"use client";

import { useState } from "react";

const fmtDay = (day: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T12:00:00+05:30`).toLocaleDateString("en-IN", opts);

/** Daily views as bars (one series, the site's accent). Hover/focus a day for its numbers; table below. */
type Day = { day: string; views: number; visitors: number | null };

export function DailyBars({ days, height = 200 }: { days: Day[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.views));
  const h = hover === null ? null : days[hover];
  const label = (d: Day) =>
    `${fmtDay(d.day, { weekday: "short", day: "numeric", month: "short" })}: ${d.views} views${d.visitors === null ? "" : `, ${d.visitors} visitors`}`;

  return (
    <div>
      <div className="relative" style={{ height }} onMouseLeave={() => setHover(null)}>
        <span className="absolute -top-1 left-0 text-[0.85rem] text-ink-soft">{max}</span>
        <div className="absolute inset-x-0 top-2 border-t border-dashed border-rule" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 border-t border-rule" aria-hidden />
        <div className="absolute inset-0 top-2 flex items-end gap-[2px] pl-8">
          {days.map((d, i) => (
            <div
              key={d.day}
              tabIndex={0}
              role="img"
              aria-label={label(d)}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="flex h-full min-w-0 flex-1 items-end outline-none focus-visible:bg-paper-deep"
            >
              <div
                className={`w-full rounded-t-[4px] bg-accent transition-opacity ${hover !== null && hover !== i ? "opacity-45" : ""}`}
                style={{ height: d.views ? `${Math.max(2, (d.views / max) * 100)}%` : 0 }}
              />
            </div>
          ))}
        </div>
        {h ? (
          <div
            className="pointer-events-none absolute -top-12 z-10 -translate-x-1/2 whitespace-nowrap rounded-sm border border-rule bg-paper px-3 py-1.5 text-[0.95rem] text-ink shadow-sm"
            style={{ left: `calc(2rem + (100% - 2rem) * ${(hover! + 0.5) / days.length})` }}
          >
            {label(h)}
          </div>
        ) : null}
      </div>
      <div className="mt-1.5 flex justify-between pl-8 text-[0.85rem] text-ink-soft">
        <span>{fmtDay(days[0].day, { day: "numeric", month: "short" })}</span>
        {days.length > 10 ? <span>{fmtDay(days[Math.floor(days.length / 2)].day, { day: "numeric", month: "short" })}</span> : null}
        <span>Today</span>
      </div>
      <details className="mt-3 text-[0.98rem]">
        <summary className="cursor-pointer text-link">Show as a table</summary>
        <table className="mt-2 w-full max-w-md text-left">
          <thead>
            <tr className="border-b border-rule text-ink-soft">
              <th className="py-1 font-normal">Day</th>
              <th className="py-1 text-right font-normal">Views</th>
              <th className="py-1 text-right font-normal">Visitors</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.day} className="border-b border-rule/60">
                <td className="py-1">{fmtDay(d.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                <td className="py-1 text-right tabular-nums">{d.views}</td>
                <td className="py-1 text-right tabular-nums">{d.visitors ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** Ranked horizontal bars; long tails fold into "Other". With `onPick`, clicking a row filters by it. */
export function BarList({
  rows,
  empty = "Nothing yet.",
  top = 8,
  onPick,
}: {
  rows: [label: string, value: number, key?: string][];
  empty?: string;
  top?: number;
  onPick?: (key: string) => void;
}) {
  const [all, setAll] = useState(false);
  const sorted = [...rows].sort((a, b) => b[1] - a[1]);
  const shown = sorted.slice(0, all ? sorted.length : top);
  const rest = all ? 0 : sorted.slice(top).reduce((n, [, v]) => n + v, 0);
  if (rest) shown.push(["Other", rest]);
  const max = Math.max(1, ...shown.map(([, v]) => v));
  if (!shown.length) return <p className="text-ink-soft">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {shown.map(([label, v, key]) => (
        <li key={label}>
          <div className="flex items-baseline justify-between gap-3 text-[1.02rem]">
            {onPick && key ? (
              <button type="button" onClick={() => onPick(key)} title="Filter by this" className="min-w-0 truncate text-left text-link hover:underline">
                {label}
              </button>
            ) : (
              <span className="min-w-0 truncate text-ink">{label}</span>
            )}
            <span className="tabular-nums text-ink">{v}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-[4px] bg-paper-deep">
            <div className="h-full rounded-[4px] bg-accent/80" style={{ width: `${(v / max) * 100}%` }} />
          </div>
        </li>
      ))}
      {sorted.length > top ? (
        <li>
          <button type="button" onClick={() => setAll(!all)} className="text-[0.98rem] font-semibold text-link underline">
            {all ? "Show fewer" : `Show all ${sorted.length}`}
          </button>
        </li>
      ) : null}
    </ul>
  );
}

/** Sum a per-day map field across days, e.g. pages or refs. */
export function sumMaps<K extends string>(days: Record<K, Record<string, number>>[], key: K): [string, number][] {
  const out = new Map<string, number>();
  for (const d of days) for (const [k, v] of Object.entries(d[key])) out.set(k, (out.get(k) ?? 0) + Number(v));
  return [...out];
}
