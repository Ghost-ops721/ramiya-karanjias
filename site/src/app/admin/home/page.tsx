"use client";

import { useEffect, useMemo, useState } from "react";
import { siteHref, SaveBar, useToast, useUnsavedWarning } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { EditField, EditPanel } from "@/components/admin/EditFields";
import { listArticles, loadNav, loadSettings, patchNav, saveSiteSettings, type AdminArticle } from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnOutline } from "@/lib/buttons";
import { move } from "@/lib/nav-edit";

type Word = { label: string; href: string };
type HomeState = { name: string; tagline: string; featured: string[]; words: Word[] };

const MAX_FEATURED = 8;
const arrow = "h-9 w-9 shrink-0 rounded-sm border border-rule bg-paper text-ink hover:border-ink disabled:opacity-30";

export default function HomeEditorPage() {
  const { user } = useAdminAuth();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [saved, setSaved] = useState<HomeState | null>(null);
  const [h, setH] = useState<HomeState | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([listArticles(), loadNav(), loadSettings()]).then(([a, n, s]) => {
      const state = { name: s.name, tagline: s.tagline, featured: n.homeFeatured, words: s.linkWords ?? [] };
      setArticles(a.filter((x) => x.published).sort((x, y) => x.title.localeCompare(y.title)));
      setSaved(state);
      setH(state);
    });
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(h);
  useUnsavedWarning(dirty);
  const titleOf = useMemo(() => new Map(articles.map((a) => [a.slug, a.title])), [articles]);

  if (!h || !saved) return <p className="text-[1.1rem] text-ink-soft">Loading…</p>;
  const set = (patch: Partial<HomeState>) => setH({ ...h, ...patch });

  function addFeatured() {
    const slug = articles.find((a) => a.title === pick)?.slug;
    if (!slug) return alert("Pick an article from the list.");
    if (!h!.featured.includes(slug)) set({ featured: [...h!.featured, slug] });
    setPick("");
  }

  async function save() {
    setBusy(true);
    try {
      const email = user?.email || user?.uid || "admin";
      const words = h!.words.map((w) => ({ label: w.label.trim(), href: w.href.trim() })).filter((w) => w.label && w.href);
      await saveSiteSettings({ name: h!.name.trim(), tagline: h!.tagline.trim(), linkWords: words }, email);
      await patchNav((current) => ({ sections: current, homeFeatured: h!.featured }), email);
      await revalidate({ paths: ["/"] });
      const next = { ...h!, words };
      setSaved(next);
      setH(next);
      toast("Saved");
    } catch (err) {
      console.error(err);
      alert("Saving failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl pb-24">
      <p className="kicker mb-2">Home page</p>
      <h1 className="font-display text-[2rem] text-ink">Home page</h1>
      <p className="mt-2 text-[1.08rem] text-ink-soft">
        What visitors see first.{" "}
        <a href={siteHref("/")} target="_blank" rel="noopener">
          Open the home page ↗
        </a>
      </p>

      <div className="mt-6">
        <EditPanel title="Name and tagline (top of every page)">
          <EditField label="Site name" value={h.name} onChange={(name) => set({ name })} />
          <EditField label="Tagline" value={h.tagline} onChange={(tagline) => set({ tagline })} rows={3} />
        </EditPanel>

        <EditPanel title={`Featured articles (up to ${MAX_FEATURED}): the first one is the big “Start here”`}>
          <ol className="space-y-2">
            {h.featured.map((slug, i) => (
              <li key={slug} className="flex items-center gap-2 border-b border-rule pb-2">
                <span className="w-6 text-ink-soft">{i + 1}.</span>
                <span className="min-w-0 flex-1 text-[1.08rem]">
                  {titleOf.get(slug) ?? <em className="text-ink-soft">{slug} (not published, hidden on the site)</em>}
                </span>
                <button type="button" className={arrow} disabled={i === 0} aria-label="Move up" onClick={() => set({ featured: move(h.featured, i, -1) })}>
                  ↑
                </button>
                <button type="button" className={arrow} disabled={i === h.featured.length - 1} aria-label="Move down" onClick={() => set({ featured: move(h.featured, i, 1) })}>
                  ↓
                </button>
                <button type="button" className="px-2 text-[0.98rem] font-semibold text-accent underline" onClick={() => set({ featured: h.featured.filter((s) => s !== slug) })}>
                  Remove
                </button>
              </li>
            ))}
          </ol>
          {h.featured.length < MAX_FEATURED ? (
            <div className="flex flex-wrap gap-2">
              <input
                list="published-articles"
                value={pick}
                onChange={(e) => setPick(e.target.value)}
                placeholder="Type to find an article…"
                aria-label="Add a featured article"
                className="admin-field min-w-0 flex-1 px-3 py-2.5 text-[1.05rem]"
              />
              <datalist id="published-articles">
                {articles.map((a) => (
                  <option key={a.slug} value={a.title} />
                ))}
              </datalist>
              <button type="button" onClick={addFeatured} className={btnOutline}>
                Add
              </button>
            </div>
          ) : null}
        </EditPanel>

        <EditPanel title="“Explore more about” links">
          {h.words.map((w, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input
                value={w.label}
                aria-label="Link words"
                placeholder="Words shown"
                onChange={(e) => set({ words: h.words.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })}
                className="admin-field min-w-0 flex-1 basis-56 px-3 py-2 text-[1.05rem]"
              />
              <input
                value={w.href}
                aria-label="Link goes to"
                placeholder="/article/… or /section/…"
                onChange={(e) => set({ words: h.words.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)) })}
                className="admin-field min-w-0 flex-1 basis-56 px-3 py-2 text-[1rem]"
              />
              <button type="button" className={arrow} disabled={i === 0} aria-label="Move up" onClick={() => set({ words: move(h.words, i, -1) })}>
                ↑
              </button>
              <button type="button" className={arrow} disabled={i === h.words.length - 1} aria-label="Move down" onClick={() => set({ words: move(h.words, i, 1) })}>
                ↓
              </button>
              <button type="button" className="px-2 text-[0.98rem] font-semibold text-accent underline" onClick={() => set({ words: h.words.filter((_, k) => k !== i) })}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={() => set({ words: [...h.words, { label: "", href: "" }] })} className={btnOutline}>
            + Add a link
          </button>
        </EditPanel>
      </div>

      <SaveBar dirty={dirty} busy={busy} onSave={() => void save()} onUndo={() => setH(saved)} />
    </div>
  );
}
