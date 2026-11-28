"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { adminHref, siteHref, timeAgo } from "@/components/admin/AdminApp";
import { listArticles, loadNav, type AdminArticle } from "@/components/admin/saveContent";
import { btnSolid } from "@/lib/buttons";
import { sectionOf } from "@/lib/nav-edit";
import type { Section } from "@/lib/nav";

type Status = "active" | "published" | "draft" | "trash";

function statusOf(a: AdminArticle): Exclude<Status, "active"> {
  return a.trashed ? "trash" : a.published ? "published" : "draft";
}

const STATUS_LABEL = { published: "Published", draft: "Draft", trash: "In trash" } as const;

export default function ArticlesPage() {
  const [articles, setArticles] = useState<AdminArticle[] | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("");
  // ?status=draft|trash|published from dashboard links (admin pages only render in the browser).
  const [status, setStatus] = useState<Status>(() => {
    const s = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("status");
    return s === "draft" || s === "trash" || s === "published" ? s : "active";
  });

  useEffect(() => {
    Promise.all([listArticles(), loadNav()]).then(([a, n]) => {
      setArticles(a);
      setSections(n.sections);
    });
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (articles ?? [])
      .map((a) => ({ a, st: statusOf(a), sec: sectionOf(sections, a.slug)?.id ?? a.section }))
      .filter(({ a, st, sec }) => {
        if (status === "active" ? st === "trash" : st !== status) return false;
        if (section && sec !== section) return false;
        return !q || a.title.toLowerCase().includes(q) || a.slug.includes(q);
      })
      .sort((x, y) => (y.a.updatedAt?.getTime() ?? 0) - (x.a.updatedAt?.getTime() ?? 0) || x.a.title.localeCompare(y.a.title));
  }, [articles, sections, query, section, status]);

  const sectionTitle = (id: string | null) => sections.find((s) => s.id === id)?.title ?? "—";

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker mb-2">Articles</p>
          <h1 className="font-display text-[2rem] text-ink">All articles</h1>
        </div>
        <Link href={adminHref("/articles/new")} className={btnSolid}>
          + New article
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title…"
          aria-label="Search articles"
          className="admin-field px-3 py-3 text-[1.1rem]"
        />
        <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section" className="admin-field px-3 py-3 text-[1.05rem]">
          <option value="">All sections</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-label="Status" className="admin-field px-3 py-3 text-[1.05rem]">
          <option value="active">Published + drafts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="trash">Trash</option>
        </select>
      </div>

      <p className="mt-4 text-[1rem] text-ink-soft">{articles ? `${rows.length} article${rows.length === 1 ? "" : "s"}` : "Loading…"}</p>

      <ul className="mt-2 divide-y divide-rule border-y border-rule">
        {rows.map(({ a, st, sec }) => (
          <li key={a.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <Link href={adminHref(`/articles/${a.slug}`)} className="min-w-0 flex-1 basis-80 text-[1.1rem] font-semibold text-ink no-underline hover:text-accent">
              {a.title}
            </Link>
            <span className="w-56 truncate text-[0.98rem] text-ink-soft">{sectionTitle(sec)}</span>
            <span
              className={`rounded-sm border px-2 py-0.5 text-[0.9rem] ${
                st === "published" ? "border-ink text-ink" : st === "draft" ? "border-accent text-accent" : "border-rule text-ink-soft"
              }`}
            >
              {STATUS_LABEL[st]}
            </span>
            <span className="w-32 text-right text-[0.95rem] text-ink-soft">{a.updatedAt ? timeAgo(a.updatedAt) : ""}</span>
            {st === "published" ? (
              <a href={siteHref(`/article/${a.slug}`)} target="_blank" rel="noopener" className="text-[0.95rem]">
                View ↗
              </a>
            ) : (
              <span className="w-[3.2rem]" />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
