"use client";

import {
  addDoc,
  deleteDoc,
  getCountFromServer,
  updateDoc,
  collection,
  doc,
  documentId,
  where,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type DocumentData,
} from "firebase/firestore";
import { clientDb } from "@/lib/firebase-client";
import type {
  RevisionAction,
  RevisionDoc,
  RevisionKind,
  SiteSettings,
} from "@/lib/cms-types";
import { homeFeatured as fallbackFeatured, type Section } from "@/lib/nav";
import { normalizeTheme } from "@/lib/theme";
import type { DayStats } from "@/lib/stats";
import { site as fallbackSite, linkWords as fallbackLinkWords } from "@/lib/site-static";
import { excerptFrom, normalizeMarkdown, slugify } from "@/lib/cms-types";

function liveDocRef(kind: RevisionKind, targetId: string) {
  const db = clientDb();
  if (kind === "settings") return doc(db, "settings", targetId);
  if (kind === "nav") return doc(db, "nav", targetId);
  return doc(db, "articles", targetId);
}

function stripMeta(data: DocumentData): Record<string, unknown> {
  const { updatedAt: _a, updatedBy: _b, ...rest } = data;
  return rest;
}

async function snapshotBeforeWrite(
  kind: RevisionKind,
  targetId: string,
  label: string,
  email: string,
  action: RevisionAction = "save",
) {
  const snap = await getDoc(liveDocRef(kind, targetId));
  if (!snap.exists()) return;

  await addDoc(collection(clientDb(), "revisions"), {
    kind,
    targetId,
    label,
    data: stripMeta(snap.data()),
    createdAt: serverTimestamp(),
    createdBy: email,
    action,
  });
}

export type SiteSettingsPatch = {
  name?: string;
  tagline?: string;
  contact?: SiteSettings["contact"];
  linkWords?: SiteSettings["linkWords"];
  theme?: SiteSettings["theme"];
};

/** Same fallbacks as the public site (lib/site-data), so the admin shows what visitors see. */
function settingsFromDoc(data: DocumentData | undefined): SiteSettings {
  return {
    name: String(data?.name ?? fallbackSite.name),
    tagline: String(data?.tagline ?? fallbackSite.tagline),
    contact: {
      name: String(data?.contact?.name ?? fallbackSite.contact.name),
      email: String(data?.contact?.email ?? fallbackSite.contact.email),
      address: String(data?.contact?.address ?? fallbackSite.contact.address),
    },
    linkWords: Array.isArray(data?.linkWords)
      ? (data!.linkWords as { label: string; href: string }[])
      : [...fallbackLinkWords],
    theme: normalizeTheme(data?.theme),
  };
}

/**
 * Partial settings write. Only provided fields are updated in Firestore so a
 * theme/contact save cannot clobber a newer site name from another edit.
 */
export async function saveSiteSettings(
  patch: SiteSettingsPatch,
  email: string,
): Promise<SiteSettings> {
  await snapshotBeforeWrite("settings", "site", "Site settings", email);

  const update: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
    updatedBy: email,
  };

  if (patch.name !== undefined) update.name = patch.name.trim();
  if (patch.tagline !== undefined) update.tagline = patch.tagline.trim();
  if (patch.contact !== undefined) {
    update.contact = {
      name: patch.contact.name.trim(),
      email: patch.contact.email.trim(),
      address: patch.contact.address.trim(),
    };
  }
  if (patch.linkWords !== undefined) {
    update.linkWords = patch.linkWords
      .map((w) => ({
        label: w.label.trim(),
        href: w.href.trim(),
      }))
      .filter((w) => w.label && w.href);
  }
  if (patch.theme !== undefined) {
    update.theme = normalizeTheme(patch.theme);
  }

  const ref = doc(clientDb(), "settings", "site");
  await setDoc(ref, update, { merge: true });
  const snap = await getDoc(ref);
  return settingsFromDoc(snap.data());
}

function cleanSections(sections: Section[]): Section[] {
  return sections.map((s) => ({
    id: s.id,
    title: s.title,
    blurb: s.blurb,
    items: s.items.map((i) => {
      const item: { title: string; slug: string; children?: typeof i.children } =
        {
          title: i.title,
          slug: i.slug,
        };
      if (i.children && i.children.length > 0) {
        item.children = i.children.map((c) => ({
          title: c.title,
          slug: c.slug,
        }));
      }
      return item;
    }),
  }));
}

/** Read–modify–write nav so concurrent section/title edits cannot overwrite each other. */
export async function patchNav(
  mutate: (sections: Section[], homeFeatured: string[]) => {
    sections: Section[];
    homeFeatured?: string[];
  },
  email: string,
): Promise<{ sections: Section[]; homeFeatured: string[] }> {
  const ref = doc(clientDb(), "nav", "sections");
  await snapshotBeforeWrite("nav", "sections", "Navigation & sections", email);

  const snap = await getDoc(ref);
  const currentSections = Array.isArray(snap.data()?.sections)
    ? (snap.data()!.sections as Section[])
    : [];
  const currentFeatured = Array.isArray(snap.data()?.homeFeatured)
    ? (snap.data()!.homeFeatured as string[])
    : [];

  const result = mutate(currentSections, currentFeatured);
  const sections = cleanSections(result.sections);
  const homeFeatured = (result.homeFeatured ?? currentFeatured)
    .map((s) => s.trim())
    .filter(Boolean);

  await setDoc(
    ref,
    {
      sections,
      homeFeatured,
      updatedAt: serverTimestamp(),
      updatedBy: email,
    },
    { merge: true },
  );

  return { sections, homeFeatured };
}

export type CommentStatus = "pending" | "approved" | "spam";
export type AdminComment = {
  id: string;
  slug: string;
  parent: string | null;
  name: string;
  email: string;
  text: string;
  status: CommentStatus;
  isAuthor: boolean;
  createdAt: Date | null;
};

const commentsCol = () => collection(clientDb(), "comments");

export async function listComments(status: CommentStatus): Promise<AdminComment[]> {
  const snap = await getDocs(query(commentsCol(), where("status", "==", status)));
  return snap.docs
    .map((d) => {
      const c = d.data();
      return {
        id: d.id,
        slug: String(c.slug ?? ""),
        parent: c.parent ?? null,
        name: String(c.name ?? ""),
        email: String(c.email ?? ""),
        text: String(c.text ?? ""),
        status: c.status as CommentStatus,
        isAuthor: c.isAuthor === true,
        createdAt: toDate(c.createdAt),
      };
    })
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
}

/** Comments with a status (one cheap count query; used for badges and "At a Glance"). */
export async function commentCount(status: CommentStatus): Promise<number> {
  return (await getCountFromServer(query(commentsCol(), where("status", "==", status)))).data().count;
}
export const pendingCommentCount = () => commentCount("pending");

/** Newest comments of any status, for the dashboard's Activity box. */
export async function recentComments(n = 5): Promise<AdminComment[]> {
  const snap = await getDocs(query(commentsCol(), orderBy("createdAt", "desc"), limit(n)));
  return snap.docs.map((d) => {
    const c = d.data();
    return {
      id: d.id,
      slug: String(c.slug ?? ""),
      parent: c.parent ?? null,
      name: String(c.name ?? ""),
      email: String(c.email ?? ""),
      text: String(c.text ?? ""),
      status: c.status as CommentStatus,
      isAuthor: c.isAuthor === true,
      createdAt: toDate(c.createdAt),
    };
  });
}

export const setCommentStatus = (id: string, status: CommentStatus) => updateDoc(doc(commentsCol(), id), { status });
export const deleteComment = (id: string) => deleteDoc(doc(commentsCol(), id));
export const updateCommentText = (id: string, text: string) => updateDoc(doc(commentsCol(), id), { text: text.trim() });

/** Reply as Dr. Karanjia: published straight away, marked "Author". */
export async function replyAsAuthor(c: { slug: string; parent: string; text: string; name: string; email: string }) {
  await addDoc(commentsCol(), { ...c, text: c.text.trim(), status: "approved", isAuthor: true, createdAt: serverTimestamp() });
}

/** Daily visitor stats for the given days (missing days come back as zeros). */
export async function loadStats(days: string[]): Promise<DayStats[]> {
  const snap = await getDocs(query(collection(clientDb(), "stats"), where(documentId(), ">=", days[0]), where(documentId(), "<=", days[days.length - 1])));
  const byDay = new Map(snap.docs.map((d) => [d.id, d.data()]));
  return days.map((day) => {
    const d = byDay.get(day) ?? {};
    return {
      day,
      views: Number(d.views ?? 0),
      visitors: Number(d.visitors ?? 0),
      pages: d.pages ?? {},
      refs: d.refs ?? {},
      countries: d.countries ?? {},
      events: d.events ?? {},
      pv: d.pv ?? {},
      uv: d.uv ?? {},
      lv: d.lv ?? {},
      ev: d.ev ?? {},
    };
  });
}

/** Create or update an article. Drafts/trash are `published: false` (hidden from the public site). */
export async function saveArticleDoc(
  slug: string,
  data: {
    title: string;
    content: string;
    source: string;
    published?: boolean;
    trashed?: boolean;
    section?: string | null;
  },
  email: string,
) {
  const title = data.title.trim();
  const normalized = normalizeMarkdown(data.content);

  await snapshotBeforeWrite("article", slug, title || slug, email);

  const update: Record<string, unknown> = {
    slug,
    title,
    content: normalized,
    excerpt: excerptFrom(normalized, title),
    source: data.source.trim() || null,
    published: data.published ?? true,
    trashed: data.trashed ?? false,
    updatedAt: serverTimestamp(),
    updatedBy: email,
  };
  if (data.section !== undefined) update.section = data.section;
  await setDoc(doc(clientDb(), "articles", slug), update, { merge: true });
  articleCache = null;
}

export type AdminArticle = {
  slug: string;
  title: string;
  content: string;
  source: string;
  published: boolean;
  trashed: boolean;
  /** Last section chosen in the editor; the menu is the truth for published articles. */
  section: string | null;
  updatedAt: Date | null;
  updatedBy: string;
};

function toAdminArticle(slug: string, d: DocumentData): AdminArticle {
  return {
    slug,
    title: String(d.title ?? slug),
    content: String(d.content ?? ""),
    source: String(d.source ?? ""),
    published: d.published !== false,
    trashed: d.trashed === true,
    section: d.section ? String(d.section) : null,
    updatedAt: toDate(d.updatedAt),
    updatedBy: String(d.updatedBy ?? ""),
  };
}

// ponytail: whole collection (~4 MB) loaded once per admin session; paginate if it grows far past ~1000 articles.
let articleCache: AdminArticle[] | null = null;

export async function listArticles(): Promise<AdminArticle[]> {
  if (!articleCache) {
    const snap = await getDocs(collection(clientDb(), "articles"));
    articleCache = snap.docs.map((d) => toAdminArticle(d.id, d.data()));
  }
  return articleCache;
}

export async function getAdminArticle(slug: string): Promise<AdminArticle | null> {
  const snap = await getDoc(doc(clientDb(), "articles", slug));
  return snap.exists() ? toAdminArticle(slug, snap.data()) : null;
}

export async function loadNav(): Promise<{ sections: Section[]; homeFeatured: string[] }> {
  const data = (await getDoc(doc(clientDb(), "nav", "sections"))).data();
  return {
    sections: Array.isArray(data?.sections) ? (data!.sections as Section[]) : [],
    // Same fallback as the public home page (lib/nav-data), so admin and site always agree.
    homeFeatured: data?.homeFeatured?.length ? (data.homeFeatured as string[]) : [...fallbackFeatured],
  };
}

export async function loadSettings(): Promise<SiteSettings> {
  return settingsFromDoc((await getDoc(doc(clientDb(), "settings", "site"))).data());
}

/** URL slug for a new article that doesn't collide with an existing one. */
export async function freeArticleSlug(title: string): Promise<string> {
  const base = slugify(title) || "article";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (slug === "new") continue; // reserved: /admin/articles/new is the "new article" page
    if (!(await getDoc(doc(clientDb(), "articles", slug))).exists()) return slug;
  }
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export async function loadLiveDoc(
  kind: RevisionKind,
  targetId: string,
): Promise<Record<string, unknown> | null> {
  const snap = await getDoc(liveDocRef(kind, targetId));
  if (!snap.exists()) return null;
  return stripMeta(snap.data());
}

export async function listRevisions(max = 100): Promise<RevisionDoc[]> {
  const q = query(
    collection(clientDb(), "revisions"),
    orderBy("createdAt", "desc"),
    limit(max),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      kind: data.kind as RevisionKind,
      targetId: String(data.targetId ?? ""),
      label: String(data.label ?? data.targetId ?? "Change"),
      data: (data.data ?? {}) as Record<string, unknown>,
      createdAt: toDate(data.createdAt),
      createdBy: String(data.createdBy ?? ""),
      action: (data.action === "rollback" ? "rollback" : "save") as RevisionAction,
    };
  });
}

export type RestoreResult = {
  kind: RevisionKind;
  targetId: string;
  settings?: SiteSettings;
  sections?: Section[];
};

export async function restoreRevision(
  revisionId: string,
  email: string,
): Promise<RestoreResult> {
  const revSnap = await getDoc(doc(clientDb(), "revisions", revisionId));
  if (!revSnap.exists()) throw new Error("Revision not found");

  const rev = revSnap.data();
  const kind = rev.kind as RevisionKind;
  const targetId = String(rev.targetId ?? "");
  const payload = (rev.data ?? {}) as Record<string, unknown>;
  const label = String(rev.label ?? targetId);

  await snapshotBeforeWrite(kind, targetId, label, email, "rollback");
  if (kind === "article") articleCache = null;

  // Replace, not merge: the page goes back to exactly that version (fields added later are dropped).
  await setDoc(liveDocRef(kind, targetId), {
    ...payload,
    updatedAt: serverTimestamp(),
    updatedBy: email,
  });


  const result: RestoreResult = { kind, targetId };

  if (kind === "settings") {
    result.settings = {
      name: String(payload.name ?? ""),
      tagline: String(payload.tagline ?? ""),
      contact: {
        name: String((payload.contact as { name?: string })?.name ?? ""),
        email: String((payload.contact as { email?: string })?.email ?? ""),
        address: String((payload.contact as { address?: string })?.address ?? ""),
      },
      linkWords: Array.isArray(payload.linkWords)
        ? (payload.linkWords as { label: string; href: string }[])
        : [],
      theme: normalizeTheme(payload.theme),
    };
  }

  if (kind === "nav" && Array.isArray(payload.sections)) {
    result.sections = payload.sections as Section[];
  }

  return result;
}

export function revalidatePathsFor(
  kind: RevisionKind,
  targetId: string,
): { paths?: string[]; slug?: string; all?: boolean } {
  if (kind === "article") return { slug: targetId, paths: ["/", "/topics"] };
  return { all: true }; // menu / settings / theme show on every page
}
