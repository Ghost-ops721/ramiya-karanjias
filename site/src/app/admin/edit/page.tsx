"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ArticleBody } from "@/components/ArticleBody";
import { adminHref, editHref, siteHref, timeAgo, useToast, useUnsavedWarning } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import {
  freeArticleSlug,
  getAdminArticle,
  loadNav,
  patchNav,
  saveArticleDoc,
  type AdminArticle,
} from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnOutline, btnSolid } from "@/lib/buttons";
import { slugify } from "@/lib/cms-types";
import { placeInNav, sectionOf } from "@/lib/nav-edit";
import type { Section } from "@/lib/nav";

type Fields = { title: string; content: string; section: string };
type Mode = "draft" | "publish" | "update" | "unpublish" | "trash" | "restore";

const DONE: Record<Mode, string> = {
  draft: "Draft saved",
  publish: "Published",
  update: "Updated",
  unpublish: "Taken off the site",
  trash: "Moved to trash",
  restore: "Restored as draft",
};

const readLocal = (key: string): (Fields & { at: number }) | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

// ponytail: ?slug= instead of /articles/[slug]: a static export only has pages known at build time, and new articles come later.
export default function ArticleEditorPage() {
  return (
    <Suspense>
      <ArticleEditor />
    </Suspense>
  );
}

function ArticleEditor() {
  const slug = useSearchParams().get("slug") || "new";
  const isNew = slug === "new";
  const router = useRouter();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const { user, getIdToken } = useAdminAuth();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const localKey = `admin-draft:${slug}`;

  const [loaded, setLoaded] = useState<AdminArticle | null>(null);
  const [missing, setMissing] = useState(false);
  const [nav, setNav] = useState<Section[]>([]);
  const [committed, setCommitted] = useState<Fields | null>(null);
  const [f, setF] = useState<Fields>({ title: "", content: "", section: "" });
  const [restore, setRestore] = useState<(Fields & { at: number }) | null>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [localPics, setLocalPics] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [picOpen, setPicOpen] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null); // percent while a picture uploads

  useEffect(() => {
    Promise.all([isNew ? null : getAdminArticle(slug), loadNav()]).then(([doc, n]) => {
      if (!isNew && !doc) return setMissing(true);
      const initial: Fields = {
        title: doc?.title ?? "",
        content: doc?.content ?? "",
        section:
          sectionOf(n.sections, slug)?.id ??
          doc?.section ??
          (isNew ? new URLSearchParams(window.location.search).get("section") ?? "" : ""),
      };
      setLoaded(doc);
      setNav(n.sections);
      setCommitted(initial);
      setF(initial);
      const local = readLocal(localKey);
      if (local && (local.title !== initial.title || local.content !== initial.content || local.section !== initial.section)) {
        setRestore(local);
      }
    });
  }, [slug, isNew, localKey]);

  const dirty = !!committed && (f.title !== committed.title || f.content !== committed.content || f.section !== committed.section);
  useUnsavedWarning(dirty);

  // Keep a copy of unsaved work in this browser, so a crash or closed tab loses nothing.
  useEffect(() => {
    try {
      if (dirty) localStorage.setItem(localKey, JSON.stringify({ ...f, at: Date.now() }));
      else if (committed && !restore) localStorage.removeItem(localKey);
    } catch {}
  }, [dirty, f, localKey, committed, restore]);

  const status = !loaded ? "new" : loaded.trashed ? "trash" : loaded.published ? "published" : "draft";

  async function save(mode: Mode) {
    setMsg(null);
    const title = f.title.trim();
    if (!title) return setMsg("Please add a title first.");
    const publish = mode === "publish" || mode === "update";
    if (publish && !f.section) return setMsg("Choose a section before publishing.");
    if (mode === "trash" && !confirm("Move this article to the trash? It disappears from the website, and you can restore it any time.")) return;
    if (mode === "unpublish" && !confirm("Take this article off the website? It stays here as a draft.")) return;

    setBusy(true);
    try {
      const email = user?.email || user?.uid || "admin";
      const s = isNew ? await freeArticleSlug(title) : slug;
      await saveArticleDoc(
        s,
        { title, content: f.content, source: loaded?.source ?? "", published: publish, trashed: mode === "trash", section: f.section || null },
        email,
      );
      // Keep a shorter menu label the author chose, unless the title itself changed.
      const menuFor = (current: Section[]) => {
        const item = sectionOf(current, s)?.items.find((i) => i.slug === s);
        const label = item && title === loaded?.title ? item.title : title;
        return placeInNav(current, s, publish ? f.section : null, label);
      };
      // Only touch the menu (and History) when it actually changes.
      const menuChanged = JSON.stringify(menuFor(nav)) !== JSON.stringify(nav);
      if (menuChanged) {
        const { sections } = await patchNav((current) => ({ sections: menuFor(current) }), email);
        setNav(sections);
      }
      // A menu change shows on every page (section lists, sidebars); a text edit only on these.
      const oldSection = sectionOf(nav, s)?.id;
      await revalidate({
        slug: s,
        all: menuChanged,
        paths: ["/", "/topics", ...[f.section, oldSection].filter(Boolean).map((id) => `/section/${id}`)],
      });
      try {
        localStorage.removeItem(localKey);
      } catch {}
      toast(DONE[mode]);
      if (isNew) return router.replace(editHref(s));
      setLoaded((prev) => prev && { ...prev, title, published: publish, trashed: mode === "trash", updatedAt: new Date(), updatedBy: email });
      setCommitted({ ...f, title });
      setF((prev) => ({ ...prev, title }));
    } catch (err) {
      console.error(err);
      setMsg("Saving failed. Your text is safe in this browser. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  /** Toolbar: wrap the selection (bold, italic, link) or prefix the selected lines (heading, list, quote). */
  function edit(kind: "wrap" | "lines", before: string, after = "", placeholder = "text") {
    const el = textRef.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    let next: string;
    let selA: number;
    let selB: number;
    if (kind === "wrap") {
      const inner = value.slice(a, b) || placeholder;
      next = value.slice(0, a) + before + inner + after + value.slice(b);
      selA = a + before.length;
      selB = selA + inner.length;
    } else {
      const lineStart = value.lastIndexOf("\n", a - 1) + 1;
      const block = value.slice(lineStart, b) || placeholder;
      const lines = block.split("\n").map((l, i) => (before === "1. " ? `${i + 1}. ` : before) + l);
      const joined = lines.join("\n");
      next = value.slice(0, lineStart) + joined + value.slice(Math.max(b, lineStart));
      selA = lineStart;
      selB = lineStart + joined.length;
    }
    setF((prev) => ({ ...prev, content: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(selA, selB);
    });
  }

  /** Insert text at the cursor in the writing box. */
  function insertAtCursor(text: string) {
    const el = textRef.current;
    const at = el?.selectionStart ?? f.content.length;
    setF((prev) => ({ ...prev, content: prev.content.slice(0, at) + text + prev.content.slice(at) }));
    requestAnimationFrame(() => el?.focus());
  }

  /** Upload a picture from the computer: shrunk to web size first, then saved with the site (live after the next publish). */
  async function uploadPicture(file: File) {
    setPicOpen(false);
    setMsg(null);
    try {
      const caption = prompt("A short description of the picture (optional, helps visually impaired readers):") ?? "";
      setUploading(0);
      const body = await shrinkForWeb(file);
      const name = file.name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-]+/gi, "-").toLowerCase().slice(0, 60) || "picture";
      const ext = body.type === "image/jpeg" ? "jpg" : file.name.split(".").pop()?.toLowerCase() || "jpg";
      const form = new FormData();
      form.append("file", body, `${name}.${ext}`);
      form.append("slug", isNew ? "new" : slug);
      const res = await fetch("/api/upload", { method: "POST", headers: { authorization: `Bearer ${(await getIdToken()) ?? ""}` }, body: form });
      const out = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !out.url) throw new Error(out.error ?? `upload failed (${res.status})`);
      // The picture goes live with the next publish (~3 min); until then the preview shows the local copy.
      setLocalPics((prev) => ({ ...prev, [out.url!]: URL.createObjectURL(body) }));
      insertAtCursor(`\n\n![${caption.replace(/[\[\]]/g, "")}](${out.url})\n\n`);
    } catch (err) {
      console.error(err);
      setMsg("The picture could not be uploaded. Please try again, or use a picture's web address.");
    } finally {
      setUploading(null);
    }
  }

  function addLink(image: boolean) {
    const url = prompt(image ? "Paste the picture's web address (https://…)" : "Paste the link address (https://… or /article/…)");
    if (url) edit("wrap", image ? "![" : "[", `](${url.trim()})`, image ? "picture" : "link text");
  }

  if (missing) {
    return (
      <div className="max-w-3xl">
        <h1 className="font-display text-[2rem] text-ink">Article not found</h1>
        <p className="mt-3">
          <Link href={adminHref("/articles")}>← Back to all articles</Link>
        </p>
      </div>
    );
  }
  if (!committed) return <p className="text-[1.1rem] text-ink-soft">Loading…</p>;

  const urlSlug = isNew ? slugify(f.title) || "…" : slug;
  const tool = "rounded-sm border border-rule bg-paper px-3 py-1.5 text-[1rem] font-semibold text-ink hover:border-ink";

  return (
    <div className="max-w-360">
      <p className="mb-3">
        <Link href={adminHref("/articles")} className="text-[1.02rem]">
          ← All articles
        </Link>
      </p>

      {restore ? (
        <div className="mb-5 border border-accent bg-paper-deep/60 p-4 text-[1.05rem]">
          You have unsaved changes from {timeAgo(new Date(restore.at))} on this device.
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className={`${btnSolid} px-4 py-2`}
              onClick={() => {
                setF({ title: restore.title, content: restore.content, section: restore.section });
                setRestore(null);
              }}
            >
              Bring them back
            </button>
            <button
              type="button"
              className={`${btnOutline} px-4 py-2`}
              onClick={() => {
                try {
                  localStorage.removeItem(localKey);
                } catch {}
                setRestore(null);
              }}
            >
              Discard them
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[1rem] text-ink-soft">
        <span className="kicker">{isNew ? "New article" : "Edit article"}</span>
        <span>
          Status:{" "}
          <strong className="text-ink">{{ new: "Not saved yet", draft: "Draft", published: "Published", trash: "In trash" }[status]}</strong>
        </span>
        <span>Web address: /article/{urlSlug}</span>
        {status === "published" ? (
          <a href={siteHref(`/article/${slug}`)} target="_blank" rel="noopener">
            View on site ↗
          </a>
        ) : null}
        {loaded?.updatedAt ? (
          <span>
            Last saved {timeAgo(loaded.updatedAt)}
            {loaded.updatedBy ? ` by ${loaded.updatedBy}` : ""}
          </span>
        ) : null}
        {dirty ? <span className="font-semibold text-accent">Unsaved changes</span> : null}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_20rem]">
        <input
          value={f.title}
          onChange={(e) => setF({ ...f, title: e.target.value })}
          placeholder="Title"
          aria-label="Title"
          className="admin-field px-3 py-3 font-display text-[1.6rem]"
        />
        <select
          value={f.section}
          onChange={(e) => setF({ ...f, section: e.target.value })}
          aria-label="Section"
          className="admin-field px-3 py-3 text-[1.05rem]"
        >
          <option value="">— Choose a section —</option>
          {nav.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex gap-2 lg:hidden" role="tablist">
        {(["write", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={tab === t ? `${btnSolid} px-4 py-2` : `${btnOutline} px-4 py-2`}
          >
            {t === "write" ? "Write" : "Preview"}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className={tab === "write" ? "" : "hidden lg:block"}>
          <div className="mb-2 flex flex-wrap gap-2" aria-label="Formatting">
            <button type="button" className={tool} onClick={() => edit("wrap", "**", "**", "bold text")} title="Bold">
              B
            </button>
            <button type="button" className={`${tool} italic`} onClick={() => edit("wrap", "*", "*", "italic text")} title="Italic">
              I
            </button>
            <button type="button" className={tool} onClick={() => edit("lines", "## ", "", "Heading")}>
              Heading
            </button>
            <button type="button" className={tool} onClick={() => edit("lines", "### ", "", "Sub-heading")}>
              Sub-heading
            </button>
            <button type="button" className={tool} onClick={() => edit("lines", "- ", "", "item")}>
              • List
            </button>
            <button type="button" className={tool} onClick={() => edit("lines", "1. ", "", "item")}>
              1. List
            </button>
            <button type="button" className={tool} onClick={() => edit("lines", "> ", "", "quote")}>
              Quote
            </button>
            <button type="button" className={tool} onClick={() => addLink(false)}>
              Link
            </button>
            <button type="button" className={tool} aria-expanded={picOpen} onClick={() => setPicOpen((v) => !v)}>
              Picture
            </button>
          </div>
          {picOpen ? (
            <div className="mb-2 flex flex-wrap items-center gap-3 border border-rule bg-paper-deep/40 p-3">
              <label className={`${btnSolid} cursor-pointer px-4 py-2`}>
                Upload from this computer
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => e.target.files?.[0] && void uploadPicture(e.target.files[0])} />
              </label>
              <button type="button" className={`${btnOutline} px-4 py-2`} onClick={() => { setPicOpen(false); addLink(true); }}>
                Use a picture&apos;s web address
              </button>
              <span className="text-[0.95rem] text-ink-soft">The picture is added where the cursor is.</span>
            </div>
          ) : null}
          {uploading !== null ? <p className="mb-2 font-semibold text-ink">Uploading picture…</p> : null}
          <textarea
            ref={textRef}
            value={f.content}
            onChange={(e) => setF({ ...f, content: e.target.value })}
            aria-label="Article text"
            placeholder="Write or paste the article here. Leave an empty line between paragraphs."
            spellCheck
            className="admin-field min-h-[60vh] w-full px-4 py-3 text-[1.1rem] leading-relaxed"
          />
        </div>

        <div className={tab === "preview" ? "" : "hidden lg:block"}>
          <p className="kicker mb-2">Preview: exactly as it will look on the site</p>
          <div className="site-preview max-h-[75vh] overflow-y-auto border border-rule bg-paper p-5 sm:p-7">
            <h1 className="font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-tight text-ink">{f.title || "Title"}</h1>
            <hr className="paper-rule my-6" />
            <ArticleBody content={Object.entries(localPics).reduce((c, [url, local]) => c.replaceAll(url, local), f.content) || "*Start writing to see the preview.*"} />
          </div>
        </div>
      </div>

      {msg ? <p className="mt-4 text-[1.1rem] font-semibold text-accent">{msg}</p> : null}

      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-3 border-t border-rule bg-paper/95 py-4 backdrop-blur-sm">
        {status === "trash" ? (
          <button type="button" disabled={busy} onClick={() => void save("restore")} className={btnSolid}>
            Restore as draft
          </button>
        ) : status === "published" ? (
          <>
            <button type="button" disabled={busy} onClick={() => void save("update")} className={btnSolid}>
              {busy ? "Saving…" : "Update"}
            </button>
            <button type="button" disabled={busy} onClick={() => void save("unpublish")} className={btnOutline}>
              Unpublish
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => void save("publish")} className={btnSolid}>
              {busy ? "Saving…" : "Publish"}
            </button>
            <button type="button" disabled={busy} onClick={() => void save("draft")} className={btnOutline}>
              Save draft
            </button>
          </>
        )}
        {status === "draft" || status === "published" ? (
          <button type="button" disabled={busy} onClick={() => void save("trash")} className="ml-auto text-[1.02rem] font-semibold text-accent underline">
            Move to trash
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Photos from phones/cameras are huge: shrink to at most 1600px wide (JPEG) so pages stay fast. GIFs and small files go as they are. */
async function shrinkForWeb(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  if (scale === 1 && file.size < 600_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNG areas become white rather than black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), "image/jpeg", 0.85));
}
