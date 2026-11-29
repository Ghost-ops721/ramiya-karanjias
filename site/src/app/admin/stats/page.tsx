"use client";

import { useEffect, useMemo, useState } from "react";
import { BarList, DailyBars, sumMaps } from "@/components/admin/StatsCharts";
import { loadNav, loadStats } from "@/components/admin/saveContent";
import { btnOutline, btnSolid } from "@/lib/buttons";
import { lastDays, type DayStats } from "@/lib/stats";
import { OLDER, hasFilter, viewDay, type Filters } from "@/lib/stats-filter";

const RANGES = [7, 30, 90] as const;
const DEVICES: Record<string, string> = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };
const OLDER_LABEL = "Before details were recorded";
/** A list row: the OLDER bucket gets a plain label and can't be clicked to filter. */
const row = (key: string, label: (k: string) => string, v: number): [string, number, string?] =>
  key === OLDER ? [OLDER_LABEL, v] : [label(key), v, key];
const regionName = (() => {
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    return (cc: string) => (cc === "??" ? "Unknown" : (dn.of(cc) ?? cc));
  } catch {
    return (cc: string) => cc;
  }
})();

export default function StatsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(7);
  const [data, setData] = useState<{ range: number; days: DayStats[] } | null>(null);
  const [nav, setNav] = useState<{ titles: Map<string, string>; sectionOfPath: Map<string, string>; sections: [string, string][] }>({
    titles: new Map(),
    sectionOfPath: new Map(),
    sections: [],
  });
  const [f, setF] = useState<Filters>({});
  const [error, setError] = useState(false);

  useEffect(() => {
    loadNav().then((n) => {
      const titles = new Map<string, string>([["/", "Home page"], ["/topics", "All topics"], ["/article/about", "About"]]);
      const sectionOfPath = new Map<string, string>();
      for (const s of n.sections) {
        titles.set(`/section/${s.id}`, `Section page: ${s.title}`);
        sectionOfPath.set(`/section/${s.id}`, s.id);
        for (const i of s.items) {
          titles.set(`/article/${i.slug}`, i.title);
          sectionOfPath.set(`/article/${i.slug}`, s.id);
        }
      }
      setNav({ titles, sectionOfPath, sections: n.sections.map((s) => [s.id, s.title]) });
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
  const sectionOf = (p: string) => nav.sectionOfPath.get(p);
  const view = useMemo(() => (all ?? []).map((d) => viewDay(d, f, (p) => nav.sectionOfPath.get(p))), [all, f, nav]);
  const cur = view.slice(range);
  const prev = view.slice(0, range);
  const sum = (ds: typeof view, k: "views" | "visitors") => ds.reduce((n, d) => n + (d[k] ?? 0), 0);
  const visitorsSplit = !(f.page || f.section);
  const filtered = hasFilter(f);
  const firstCombo = all?.find((d) => Object.keys(d.pv).length)?.day;
  // Average over days the stats existed, not the whole range, so a new site isn't shown as quieter than it is.
  const firstDay = all?.find((d) => d.views)?.day;
  const perDay = (ds: typeof view) => {
    const n = firstDay ? ds.filter((d) => d.day >= firstDay).length : 0;
    return n ? Math.round(sum(ds, "views") / n) : 0;
  };

  // Options for the filter dropdowns come from what's actually in the data.
  const options = useMemo(() => {
    const countries = new Set<string>();
    const pages = new Set<string>();
    for (const d of all ?? [])
      for (const k of Object.keys(d.pv)) {
        const [cc, , ...p] = k.split("|");
        countries.add(cc);
        pages.add(p.join("|"));
      }
    return {
      countries: [...countries].sort((a, b) => regionName(a).localeCompare(regionName(b))),
      pages: [...pages].sort((a, b) => (nav.titles.get(a) ?? a).localeCompare(nav.titles.get(b) ?? b)),
    };
  }, [all, nav]);

  const set = (patch: Filters) => setF((x) => ({ ...x, ...patch }));
  const chips: [keyof Filters, string][] = [
    ["country", f.country ? regionName(f.country) : ""],
    ["device", f.device ? DEVICES[f.device] : ""],
    ["section", f.section ? (nav.sections.find(([id]) => id === f.section)?.[1] ?? f.section) : ""],
    ["page", f.page ? (nav.titles.get(f.page) ?? f.page) : ""],
  ];
  const select = "admin-field px-3 py-2 text-[1rem]";

  return (
    <div className="max-w-6xl">
      <p className="kicker mb-2">Stats</p>
      <h1 className="font-display text-[2rem] text-ink">Visitors</h1>
      <p className="mt-2 max-w-3xl text-[1.05rem] text-ink-soft">
        How many times pages were read, by how many people, from where and on what device. Click any name in the lists below
        to see only that. Counted without cookies; robots are left out. A page counts once the reader has stayed 8 seconds and scrolled or tapped.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)} className={range === r ? `${btnSolid} px-4 py-2` : `${btnOutline} px-4 py-2`}>
            Last {r} days
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-2 border border-rule bg-paper-deep/40 p-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filters">
        <select aria-label="Country" value={f.country ?? ""} onChange={(e) => set({ country: e.target.value || undefined })} className={select}>
          <option value="">All countries</option>
          {options.countries.map((c) => (
            <option key={c} value={c}>
              {regionName(c)}
            </option>
          ))}
        </select>
        <select aria-label="Device" value={f.device ?? ""} onChange={(e) => set({ device: e.target.value || undefined })} className={select}>
          <option value="">All devices</option>
          {Object.entries(DEVICES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select aria-label="Section" value={f.section ?? ""} onChange={(e) => set({ section: e.target.value || undefined, page: undefined })} className={select}>
          <option value="">All sections</option>
          {nav.sections.map(([id, t]) => (
            <option key={id} value={id}>
              {t}
            </option>
          ))}
        </select>
        <select aria-label="Page" value={f.page ?? ""} onChange={(e) => set({ page: e.target.value || undefined })} className={select}>
          <option value="">All pages</option>
          {options.pages.map((p) => (
            <option key={p} value={p}>
              {nav.titles.get(p) ?? p}
            </option>
          ))}
        </select>
      </div>
      {filtered ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.98rem]">
          <span className="text-ink-soft">Showing only:</span>
          {chips
            .filter(([, label]) => label)
            .map(([k, label]) => (
              <button key={k} type="button" onClick={() => set({ [k]: undefined })} className="rounded-full border border-rule bg-paper-deep px-3 py-1 text-ink hover:border-ink" title="Remove this filter">
                {label} ✕
              </button>
            ))}
          <button type="button" onClick={() => setF({})} className="ml-1 font-semibold text-link underline">
            Clear all filters
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-6 text-[1.1rem] text-accent">Could not load the stats. Please refresh.</p> : null}
      {!all && !error ? <p className="mt-6 text-ink-soft">Loading…</p> : null}

      {all ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Tile label="Page views" value={sum(cur, "views")} before={sum(prev, "views")} />
            {visitorsSplit ? <Tile label="Visitors" value={sum(cur, "visitors")} before={sum(prev, "visitors")} /> : <Tile label="Visitors" note="Not counted per page" />}
            <Tile label="Views per day" value={perDay(cur)} before={perDay(prev)} />
            <Tile label="Today so far" value={cur[cur.length - 1]?.views ?? 0} />
          </div>

          <section className="mt-6 border border-rule bg-paper-deep/40 p-5">
            <h2 className="kicker mb-6">Page views per day</h2>
            <DailyBars days={cur} height={range === 7 ? 180 : 220} />
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card title="Most read">
              <BarList rows={sumMaps(cur, "pages").map(([p, v]) => row(p, (k) => nav.titles.get(k) ?? k, v))} onPick={(page) => set({ page })} />
            </Card>
            <Card title="Sections">
              <BarList
                rows={[
                  ...sumMaps(cur, "pages").reduce((m, [p, v]) => {
                    // Pages outside any section (home, topics, About) are grouped so the list adds up.
                    const s = p === OLDER ? OLDER : (sectionOf(p) ?? "__other");
                    m.set(s, (m.get(s) ?? 0) + v);
                    return m;
                  }, new Map<string, number>()),
                ].map(([s, v]) =>
                  s === "__other" ? (["Home page & other pages", v] as [string, number]) : row(s, (k) => nav.sections.find(([id]) => id === k)?.[1] ?? k, v),
                )}
                onPick={(section) => set({ section, page: undefined })}
              />
            </Card>
            <Card title="Countries">
              <BarList rows={sumMaps(cur, "countries").map(([c, v]) => row(c, regionName, v))} onPick={(country) => set({ country })} />
            </Card>
            <Card title="Devices">
              <BarList rows={sumMaps(cur, "devices").map(([d, v]) => row(d, (k) => DEVICES[k] ?? k, v))} onPick={(device) => set({ device })} />
            </Card>
            <Card title={f.page || f.section ? "Where visits came from (all pages)" : "Where visits came from"}>
              <BarList rows={sumMaps(cur, "refs").map(([h, v]) => [h === OLDER ? OLDER_LABEL : h === "(direct)" ? "Typed the address / bookmark" : h, v])} />
            </Card>
            <Card title="Clicks (audio, email, outside links)">
              <BarList rows={sumMaps(cur, "events").map(([e, v]) => [e === OLDER ? OLDER_LABEL : e, v])} empty="No clicks yet." />
            </Card>
          </div>

          <p className="mt-6 text-[0.95rem] text-ink-soft">
            Days are counted in India time.
            {filtered && firstCombo
              ? ` Filters cover visits from ${new Date(`${firstCombo}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} on.`
              : ""}
          </p>
        </>
      ) : null}
    </div>
  );
}

function Tile({ label, value, before, note }: { label: string; value?: number; before?: number; note?: string }) {
  const change = before && value !== undefined ? Math.round(((value - before) / before) * 100) : null;
  return (
    <div className="border border-rule bg-paper-deep/40 p-4">
      <p className="text-[0.98rem] text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-[2.1rem] leading-none tabular-nums text-ink">{value === undefined ? "—" : value.toLocaleString("en-IN")}</p>
      {note ? <p className="mt-2 text-[0.92rem] text-ink-soft">{note}</p> : null}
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
