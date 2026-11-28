"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminHref, siteHref } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import {
  commentCount,
  listArticles,
  loadNav,
  loadSettings,
  loadStats,
  recentComments,
  type AdminArticle,
  type AdminComment,
} from "@/components/admin/saveContent";
import { DailyBars } from "@/components/admin/StatsCharts";
import { lastDays, type DayStats } from "@/lib/stats";
import { THEME_PRESETS } from "@/lib/theme";

/** "Nov 28th, 4:42 pm": the date style of the WordPress dashboard. */
function wpDate(d: Date | null) {
  if (!d) return "";
  const day = d.getDate();
  const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return `${d.toLocaleDateString("en-GB", { month: "short" })} ${day}${suffix}, ${d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toLowerCase()}`;
}

export default function DashboardPage() {
  const { user } = useAdminAuth();
  const [articles, setArticles] = useState<AdminArticle[] | null>(null);
  const [sections, setSections] = useState(0);
  const [titles, setTitles] = useState<Map<string, string>>(new Map());
  const [counts, setCounts] = useState<{ approved: number; pending: number; spam: number } | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [stats, setStats] = useState<DayStats[] | null>(null);
  const [look, setLook] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([listArticles(), loadNav()])
      .then(([a, n]) => {
        setArticles(a);
        setSections(n.sections.length);
        setTitles(new Map([["about", "About"], ...n.sections.flatMap((s) => s.items.map((i) => [i.slug, i.title] as [string, string]))]));
      })
      .catch((err) => {
        console.error(err);
        setError(true);
      });
    Promise.all([commentCount("approved"), commentCount("pending"), commentCount("spam")])
      .then(([approved, pending, spam]) => setCounts({ approved, pending, spam }))
      .catch(console.error);
    recentComments(5).then(setComments).catch(console.error);
    loadStats(lastDays(14)).then(setStats).catch(console.error);
    loadSettings()
      .then((s) => setLook(THEME_PRESETS.find((p) => JSON.stringify(p.theme) === JSON.stringify(s.theme))?.label ?? "a custom look"))
      .catch(console.error);
  }, []);

  const count = (f: (a: AdminArticle) => boolean) => articles?.filter(f).length ?? "…";
  const recent = [...(articles ?? [])]
    .filter((a) => a.updatedAt && !a.trashed)
    .sort((a, b) => b.updatedAt!.getTime() - a.updatedAt!.getTime())
    .slice(0, 6);
  const name = user?.email?.startsWith("ramiyark") ? "Dr. Karanjia" : "";
  const week = stats?.slice(7) ?? [];

  return (
    <div className="max-w-[90rem]">
      <h1 className="text-[1.8rem] font-normal text-ink">Dashboard</h1>
      {name ? <p className="mt-1 text-ink-soft">Welcome, {name}.</p> : null}
      {error ? <p className="mt-4 font-semibold text-[#d63638]">Could not load the dashboard. Please refresh.</p> : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Postbox title="At a Glance">
            <ul className="grid gap-3 sm:grid-cols-2">
              <Glance icon="📌" href="/articles" text={`${count((a) => a.published)} Published articles`} />
              <Glance icon="📂" href="/sections" text={`${sections || "…"} Sections`} />
              <Glance icon="💬" href="/comments" text={`${counts?.approved ?? "…"} Comments`} />
              <Glance icon="📝" href="/articles?status=draft" text={`${count((a) => !a.published && !a.trashed)} Drafts`} />
            </ul>
            {counts?.pending ? (
              <p className="mt-4 font-semibold text-[#d63638]">
                <Link href={adminHref("/comments")}>
                  {counts.pending} comment{counts.pending === 1 ? "" : "s"} waiting for your approval →
                </Link>
              </p>
            ) : null}
            <div className="mt-4 space-y-1 border-t border-rule pt-3 text-[1rem] text-ink-soft">
              <p>
                Website{" "}
                <a href={siteHref("/")} target="_blank" rel="noopener">
                  ramiyarkaranjia.com ↗
                </a>{" "}
                using the {look ? <Link href={adminHref("/appearance")}>{look}</Link> : "…"} look.
              </p>
              <p>
                Spam protection has caught {counts?.spam ?? "…"} spam comment{counts?.spam === 1 ? "" : "s"}. Spam is never shown on the site.
              </p>
            </div>
          </Postbox>

          <Postbox title="Activity">
            <h3 className="mb-2 text-[1rem] font-semibold text-ink">Recently Edited</h3>
            <ul className="divide-y divide-[#f0f0f1]">
              {recent.map((a) => (
                <li key={a.slug} className="grid grid-cols-[9.5rem_1fr] gap-3 py-2 text-[1rem]">
                  <span className="text-ink-soft">{wpDate(a.updatedAt)}</span>
                  <Link href={adminHref(`/articles/${a.slug}`)} className="underline">
                    {a.title}
                  </Link>
                </li>
              ))}
              {!articles ? <li className="py-2 text-ink-soft">Loading…</li> : null}
            </ul>
            <h3 className="mb-2 mt-5 text-[1rem] font-semibold text-ink">Recent Comments</h3>
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className="border-l-4 pl-3 text-[1rem]" style={{ borderColor: c.status === "pending" ? "#dba617" : "#c3c4c7" }}>
                  <p className="text-ink-soft">
                    From <strong className="text-ink">{c.name}</strong> on{" "}
                    <a href={siteHref(`/article/${c.slug}#comments`)} target="_blank" rel="noopener">
                      {titles.get(c.slug) ?? c.slug}
                    </a>
                    {c.status === "pending" ? <span className="ml-2 font-semibold text-[#996800]">[Waiting]</span> : null}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-ink">{c.text}</p>
                </li>
              ))}
              {!comments.length ? <li className="text-ink-soft">No comments yet.</li> : null}
            </ul>
            <p className="mt-3">
              <Link href={adminHref("/comments")} className="font-semibold">
                Manage comments →
              </Link>
            </p>
          </Postbox>
        </div>

        <div className="space-y-5">
          <Postbox title="Visitors (last 14 days)">
            {stats ? (
              <>
                <p className="mb-5 text-[1.05rem] text-ink">
                  Last 7 days: <strong>{week.reduce((n, d) => n + d.views, 0)}</strong> page views by <strong>{week.reduce((n, d) => n + d.visitors, 0)}</strong> visitors
                  <span className="text-ink-soft"> · the 7 days before: {stats.slice(0, 7).reduce((n, d) => n + d.views, 0)} views</span>
                </p>
                <DailyBars days={stats} height={150} />
              </>
            ) : (
              <p className="text-ink-soft">Loading…</p>
            )}
            <p className="mt-3">
              <Link href={adminHref("/stats")} className="font-semibold">
                All stats, by country, page and device →
              </Link>
            </p>
          </Postbox>

          <Postbox title="Quick Links">
            <ul className="grid gap-2 text-[1.05rem] sm:grid-cols-2">
              <li>
                • <Link href={adminHref("/articles/new")}>Write a new article</Link>
              </li>
              <li>
                • <Link href={adminHref("/comments")}>Manage comments</Link>
              </li>
              <li>
                • <Link href={adminHref("/home")}>Change the home page</Link>
              </li>
              <li>
                • <Link href={adminHref("/appearance")}>Change the look</Link>
              </li>
              <li>
                •{" "}
                <a href={siteHref("/")} target="_blank" rel="noopener">
                  View your website
                </a>
              </li>
              <li>
                •{" "}
                <a href="/help/admin-guide.mp4" target="_blank" rel="noopener">
                  Watch “How to use”
                </a>
              </li>
            </ul>
          </Postbox>
        </div>
      </div>
    </div>
  );
}

/** A white box with a title bar, like WordPress dashboard widgets. */
function Postbox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-rule bg-white">
      <h2 className="border-b border-rule px-4 py-3 text-[1.08rem] font-semibold text-ink">{title}</h2>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Glance({ icon, href, text }: { icon: string; href: string; text: string }) {
  return (
    <li className="text-[1.05rem]">
      <Link href={adminHref(href)} className="no-underline hover:underline">
        <span className="mr-2" aria-hidden>
          {icon}
        </span>
        {text}
      </Link>
    </li>
  );
}
