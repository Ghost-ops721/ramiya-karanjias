"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminHref, siteHref, timeAgo } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { listArticles, listRevisions, loadNav, loadStats, pendingCommentCount, type AdminArticle } from "@/components/admin/saveContent";
import { DailyBars } from "@/components/admin/StatsCharts";
import { lastDays, type DayStats } from "@/lib/stats";
import { btnOutline, btnSolid } from "@/lib/buttons";
import type { RevisionDoc } from "@/lib/cms-types";
import type { Section } from "@/lib/nav";

export default function DashboardPage() {
  const { user } = useAdminAuth();
  const [articles, setArticles] = useState<AdminArticle[] | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [activity, setActivity] = useState<RevisionDoc[]>([]);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState<DayStats[] | null>(null);
  const [waiting, setWaiting] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([listArticles(), loadNav(), listRevisions(10)])
      .then(([a, n, r]) => {
        setArticles(a);
        setSections(n.sections);
        setActivity(r);
      })
      .catch((err) => {
        console.error(err);
        setError(true);
      });
    loadStats(lastDays(14)).then(setStats).catch(console.error);
    pendingCommentCount().then(setWaiting).catch(console.error);
  }, []);

  const count = (f: (a: AdminArticle) => boolean) => articles?.filter(f).length ?? "…";
  const recent = [...(articles ?? [])]
    .filter((a) => a.updatedAt && !a.trashed)
    .sort((a, b) => b.updatedAt!.getTime() - a.updatedAt!.getTime())
    .slice(0, 5);
  const name = user?.email?.startsWith("ramiyark") ? "Dr. Karanjia" : "";

  return (
    <div className="max-w-5xl">
      <p className="kicker mb-2">Dashboard</p>
      <h1 className="font-display text-[2rem] text-ink">Welcome{name ? `, ${name}` : ""}</h1>
      {error ? <p className="mt-4 text-[1.1rem] text-accent">Could not load the dashboard. Please refresh.</p> : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={adminHref("/articles/new")} className={btnSolid}>
          + New article
        </Link>
        <Link href={adminHref("/articles")} className={btnOutline}>
          All articles
        </Link>
        <a href={siteHref("/")} target="_blank" rel="noopener" className={btnOutline}>
          View site ↗
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="At a glance">
          <ul className="grid grid-cols-2 gap-4 text-[1.1rem]">
            <Stat n={count((a) => a.published)} label="Published articles" href="/articles" />
            <Stat n={count((a) => !a.published && !a.trashed)} label="Drafts" href="/articles?status=draft" />
            <Stat n={sections.length || "…"} label="Sections" href="/sections" />
            <Stat n={count((a) => a.trashed)} label="In trash" href="/articles?status=trash" />
            <Stat n={waiting ?? "…"} label="Comments waiting" href="/comments" />
          </ul>
        </Card>

        <Card title="Recently edited">
          {recent.length ? (
            <ul className="space-y-3">
              {recent.map((a) => (
                <li key={a.slug} className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
                  <Link href={adminHref(`/articles/${a.slug}`)} className="text-[1.08rem]">
                    {a.title}
                  </Link>
                  <span className="shrink-0 text-[0.95rem] text-ink-soft">{timeAgo(a.updatedAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-soft">{articles ? "Nothing yet." : "Loading…"}</p>
          )}
        </Card>

        <Card title="Visitors (last 14 days)" wide>
          {stats ? (
            <>
              <p className="mb-5 text-[1.08rem] text-ink">
                Last 7 days: <strong>{stats.slice(7).reduce((n, d) => n + d.views, 0)}</strong> page views by{" "}
                <strong>{stats.slice(7).reduce((n, d) => n + d.visitors, 0)}</strong> visitors
                <span className="text-ink-soft"> · the 7 days before: {stats.slice(0, 7).reduce((n, d) => n + d.views, 0)} views</span>
              </p>
              <DailyBars days={stats} height={120} />
            </>
          ) : (
            <p className="text-ink-soft">Loading…</p>
          )}
          <p className="mt-3">
            <Link href={adminHref("/stats")} className="font-semibold">
              All stats →
            </Link>
          </p>
        </Card>

        <Card title="Activity" wide>
          {activity.length ? (
            <ul className="space-y-3">
              {activity.map((r) => (
                <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-rule pb-2 text-[1.05rem]">
                  <span>
                    {r.action === "rollback" ? "Rolled back" : "Changed"} <strong>{r.label}</strong>
                    <span className="text-ink-soft"> · {r.createdBy}</span>
                  </span>
                  <span className="text-[0.95rem] text-ink-soft">{timeAgo(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-soft">No changes recorded yet.</p>
          )}
          <p className="mt-4">
            <Link href={adminHref("/history")} className="font-semibold">
              Full history →
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <section className={`border border-rule bg-paper-deep/40 p-5 ${wide ? "lg:col-span-2" : ""}`}>
      <h2 className="kicker mb-4">{title}</h2>
      {children}
    </section>
  );
}

function Stat({ n, label, href }: { n: number | string; label: string; href: string }) {
  return (
    <li>
      <Link href={adminHref(href)} className="block no-underline">
        <span className="block font-display text-[2rem] leading-none text-ink">{n}</span>
        <span className="text-[1rem] text-link">{label}</span>
      </Link>
    </li>
  );
}
