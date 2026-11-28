"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminHref, siteHref, SaveBar, useToast, useUnsavedWarning } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { loadNav, patchNav } from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnOutline } from "@/lib/buttons";
import { slugify } from "@/lib/cms-types";
import { move } from "@/lib/nav-edit";
import type { Section } from "@/lib/nav";

const arrow = "h-9 w-9 shrink-0 rounded-sm border border-rule bg-paper text-[1.05rem] text-ink hover:border-ink disabled:opacity-30";

export default function SectionsPage() {
  const { user } = useAdminAuth();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const [saved, setSaved] = useState<Section[] | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadNav().then((n) => {
      setSaved(n.sections);
      setSections(n.sections);
    });
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(sections);
  useUnsavedWarning(dirty);

  const update = (i: number, patch: Partial<Section>) => setSections((list) => list.map((s, k) => (k === i ? { ...s, ...patch } : s)));

  function moveItem(from: number, itemIndex: number, to: number) {
    setSections((list) => {
      const item = list[from].items[itemIndex];
      return list.map((s, k) => {
        if (k === from) return { ...s, items: s.items.filter((_, j) => j !== itemIndex) };
        if (k === to) return { ...s, items: [item, ...s.items] };
        return s;
      });
    });
  }

  function addSection() {
    const title = prompt("Name of the new section");
    if (!title?.trim()) return;
    let id = slugify(title) || "section";
    while (sections.some((s) => s.id === id)) id += "-2";
    setSections((list) => [...list, { id, title: title.trim(), blurb: "", items: [] }]);
  }

  async function save() {
    if (sections.some((s) => !s.title.trim())) return alert("Every section needs a name.");
    setBusy(true);
    try {
      // ponytail: last save wins over another admin's edit made in the same minutes; fine for two editors.
      const { sections: next } = await patchNav(() => ({ sections }), user?.email || user?.uid || "admin");
      await revalidate({ paths: ["/", "/topics"] });
      setSaved(next);
      setSections(next);
      toast("Saved");
    } catch (err) {
      console.error(err);
      alert("Saving failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!saved) return <p className="text-[1.1rem] text-ink-soft">Loading…</p>;

  return (
    <div className="max-w-5xl pb-24">
      <p className="kicker mb-2">Sections & menu</p>
      <h1 className="font-display text-[2rem] text-ink">Sections & menu</h1>
      <p className="mt-2 max-w-3xl text-[1.08rem] text-ink-soft">
        Rename sections, change their order with ↑ ↓, and arrange the articles inside each one. Only published articles appear
        here. Nothing changes on the website until you press <strong>Save changes</strong>.
      </p>

      <div className="mt-6 space-y-4">
        {sections.map((s, i) => (
          <details key={s.id} className="border border-rule bg-paper-deep/30">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4">
              <span className="font-display text-[1.3rem] text-ink">{s.title || "(no name)"}</span>
              <span className="text-[0.98rem] text-ink-soft">
                {s.items.length} article{s.items.length === 1 ? "" : "s"}
              </span>
              <span className="ml-auto flex gap-2">
                <button type="button" className={arrow} disabled={i === 0} aria-label="Move section up" onClick={(e) => { e.preventDefault(); setSections(move(sections, i, -1)); }}>
                  ↑
                </button>
                <button type="button" className={arrow} disabled={i === sections.length - 1} aria-label="Move section down" onClick={(e) => { e.preventDefault(); setSections(move(sections, i, 1)); }}>
                  ↓
                </button>
              </span>
            </summary>

            <div className="space-y-4 border-t border-rule p-4">
              <label className="block">
                <span className="kicker">Section name</span>
                <input value={s.title} onChange={(e) => update(i, { title: e.target.value })} className="admin-field mt-1 w-full px-3 py-2.5 text-[1.15rem]" />
              </label>
              <label className="block">
                <span className="kicker">Short description</span>
                <textarea value={s.blurb} rows={2} onChange={(e) => update(i, { blurb: e.target.value })} className="admin-field mt-1 w-full px-3 py-2.5 text-[1.05rem]" />
              </label>

              <div className="flex flex-wrap gap-4 text-[1rem]">
                <a href={siteHref(`/section/${s.id}`)} target="_blank" rel="noopener">
                  View section ↗
                </a>
                <Link href={adminHref(`/articles/new?section=${s.id}`)}>+ New article in this section</Link>
                {s.items.length === 0 ? (
                  <button
                    type="button"
                    className="font-semibold text-accent underline"
                    onClick={() => confirm(`Delete the empty section “${s.title}”?`) && setSections(sections.filter((_, k) => k !== i))}
                  >
                    Delete this section
                  </button>
                ) : null}
              </div>

              <ol className="divide-y divide-rule border-y border-rule">
                {s.items.map((item, j) => (
                  <li key={item.slug} className="flex flex-wrap items-center gap-2 py-2">
                    <span className="flex gap-1.5">
                      <button type="button" className={arrow} disabled={j === 0} aria-label="Move up" onClick={() => update(i, { items: move(s.items, j, -1) })}>
                        ↑
                      </button>
                      <button type="button" className={arrow} disabled={j === s.items.length - 1} aria-label="Move down" onClick={() => update(i, { items: move(s.items, j, 1) })}>
                        ↓
                      </button>
                    </span>
                    <input
                      value={item.title}
                      aria-label="Menu label"
                      onChange={(e) => update(i, { items: s.items.map((x, k) => (k === j ? { ...x, title: e.target.value } : x)) })}
                      className="admin-field min-w-0 flex-1 basis-64 px-2 py-1.5 text-[1.02rem]"
                    />
                    <select
                      value={s.id}
                      aria-label="Move to section"
                      onChange={(e) => moveItem(i, j, sections.findIndex((x) => x.id === e.target.value))}
                      className="admin-field w-52 px-2 py-1.5 text-[0.95rem]"
                    >
                      {sections.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.id === s.id ? "Move to…" : x.title}
                        </option>
                      ))}
                    </select>
                    <Link href={adminHref(`/articles/${item.slug}`)} className="text-[0.95rem]">
                      Edit
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </div>

      <button type="button" onClick={addSection} className={`${btnOutline} mt-6`}>
        + Add a section
      </button>

      <SaveBar dirty={dirty} busy={busy} onSave={() => void save()} onUndo={() => setSections(saved)} />
    </div>
  );
}
