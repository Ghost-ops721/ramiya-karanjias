"use client";

import { useEffect, useMemo, useState } from "react";
import { BarList, DailyBars, sumMaps } from "@/components/admin/StatsCharts";
import { loadNav, loadStats } from "@/components/admin/saveContent";
import { btnOutline, btnSolid } from "@/lib/buttons";
import { lastDays, type DayStats } from "@/lib/stats";

const RANGES = [7, 30, 90] as const;
const regionName = (() => {
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    return (cc: string) => dn.of(cc) ?? cc;
  } catch {
    return (cc: string) => cc;
  }
})();

export default function StatsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(7);
  // Previous period + this period, tagged with the range it was loaded for.
  const [data, setData] = useState<{ range: number; days: DayStats[] } | null>(null);
  const [titles, setTitles] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState(false);

  useEffect(() => {
    loadNav().then((n) => {
      const m = new Map<string, string>([["/", "Home page"], ["/topics", "All topics"], ["/article/about", "About"]]);
      for (const s of n.sections) {
        m.set(`/section/${s.id}`, `Section: ${s.title}`);
        for (const i of s.items) m.set(`/article/${i.slug}`, i.title);
      }
      setTitles(m);
    });
  }, []);

  useEffect(() => {
    loadStats(lastDays(range * 2))
      .then((days) => setData({ range, days }))
      .catch((err) => {
        console.error(err);
        setError(true);
      });
  }, [range]);

  const all = data?.range === range ? data.days : null;
  const cur = useMemo(() => all?.slice(range) ?? [], [all, range]);
  const prev = useMemo(() => all?.slice(0, range) ?? [], [all, range]);
  const total = (ds: DayStats[], k: "views" | "visitors") => ds.reduce((n, d) => n + d[k], 0);
  const firstDay = all?.find((d) => d.views > 0)?.day;

  return (
    <div className="max-w-6xl">
      <p className="kicker mb-2">Stats</p>
      <h1 className="font-display text-[2rem] text-ink">Visitors</h1>
      <p className="mt-2 max-w-3xl text-[1.05rem] text-ink-soft">
        How many times pages were read, by how many people, and where they came from. Counted without cookies; search
        engines and other robots are left out.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)} className={range === r ? `${btnSolid} px-4 py-2` : `${btnOutline} px-4 py-2`}>
            Last {r} days
          </button>
        ))}
      </div>

      {error ? <p className="mt-6 text-[1.1rem] text-accent">Could not load the stats. Please refresh.</p> : null}
      {!all && !error ? <p className="mt-6 text-ink-soft">Loading…</p> : null}

      {all ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Tile label="Page views" value={total(cur, "views")} before={total(prev, "views")} />
            <Tile label="Visitors" value={total(cur, "visitors")} before={total(prev, "visitors")} />
            <Tile label="Views per day" value={Math.round(total(cur, "views") / range)} before={Math.round(total(prev, "views") / range)} />
            <Tile label="Today so far" value={cur[cur.length - 1].views} />
          </div>

          <section className="mt-6 border border-rule bg-paper-deep/40 p-5">
            <h2 className="kicker mb-6">Page views per day</h2>
            <DailyBars days={cur} height={range === 7 ? 180 : 220} />
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card title="Most read">
              <BarList rows={sumMaps(cur, "pages").map(([p, v]) => [titles.get(p) ?? p, v])} />
            </Card>
            <Card title="Where visits came from">
              <BarList rows={sumMaps(cur, "refs").map(([h, v]) => [h === "(direct)" ? "Typed the address / bookmark" : h, v])} />
            </Card>
            <Card title="Countries">
              <BarList rows={sumMaps(cur, "countries").map(([c, v]) => [regionName(c), v])} />
            </Card>
            <Card title="Clicks (audio, email, outside links)">
              <BarList rows={sumMaps(cur, "events")} empty="No clicks yet." />
            </Card>
          </div>

          <p className="mt-6 text-[0.95rem] text-ink-soft">
            {firstDay ? `Counting since ${new Date(`${firstDay}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. ` : "Counting has just started. "}
            Days are counted in India time.
          </p>
        </>
      ) : null}
    </div>
  );
}

function Tile({ label, value, before }: { label: string; value: number; before?: number }) {
  const change = before ? Math.round(((value - before) / before) * 100) : null;
  return (
    <div className="border border-rule bg-paper-deep/40 p-4">
      <p className="text-[0.98rem] text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-[2.1rem] leading-none tabular-nums text-ink">{value.toLocaleString("en-IN")}</p>
      {change !== null ? (
        <p className="mt-2 text-[0.92rem] text-ink-soft">
          {change === 0 ? "Same as" : `${change > 0 ? "▲" : "▼"} ${Math.abs(change)}% vs`} the period before
        </p>
      ) : null}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-rule bg-paper-deep/40 p-5">
      <h2 className="kicker mb-4">{title}</h2>
      {children}
    </section>
  );
}
