import type { DayStats } from "@/lib/stats";

export type Filters = { country?: string; device?: string; section?: string; page?: string };
export type DayView = {
  day: string;
  views: number;
  /** null when a page/section filter is on: visitors aren't recorded per page. */
  visitors: number | null;
  pages: Record<string, number>;
  countries: Record<string, number>;
  devices: Record<string, number>;
  refs: Record<string, number>;
  events: Record<string, number>;
};

export const hasFilter = (f: Filters) => Object.values(f).some(Boolean);
const add = (m: Record<string, number>, k: string, n: number) => (m[k] = (m[k] ?? 0) + n);
const split = (key: string) => {
  const [cc, dev, ...rest] = key.split("|");
  return { cc, dev, rest: rest.join("|") };
};

/**
 * One day's numbers under the filters. With no filters it uses the plain totals (which also cover
 * days before combos were recorded); with filters it uses the "country|device|…" combos.
 */
export function viewDay(d: DayStats, f: Filters, sectionOf: (path: string) => string | undefined): DayView {
  const devices: Record<string, number> = {};
  const who = (cc: string, dev: string) => (!f.country || cc === f.country) && (!f.device || dev === f.device);
  const where = (p: string) => (!f.page || p === f.page) && (!f.section || sectionOf(p) === f.section);

  if (!hasFilter(f)) {
    for (const [k, n] of Object.entries(d.pv)) add(devices, split(k).dev, n);
    return { day: d.day, views: d.views, visitors: d.visitors, pages: d.pages, countries: d.countries, devices, refs: d.refs, events: d.events };
  }

  const out: DayView = { day: d.day, views: 0, visitors: 0, pages: {}, countries: {}, devices, refs: {}, events: {} };
  for (const [k, n] of Object.entries(d.pv)) {
    const { cc, dev, rest } = split(k);
    if (!who(cc, dev) || !where(rest)) continue;
    out.views += n;
    add(out.pages, rest, n);
    add(out.countries, cc, n);
    add(devices, dev, n);
  }
  if (f.page || f.section) out.visitors = null;
  else for (const [k, n] of Object.entries(d.uv)) if (who(split(k).cc, split(k).dev)) out.visitors! += n;
  for (const [k, n] of Object.entries(d.lv)) {
    const { cc, dev, rest } = split(k);
    if (who(cc, dev)) add(out.refs, rest, n);
  }
  for (const [k, n] of Object.entries(d.ev)) {
    const { cc, dev, rest } = split(k);
    if (who(cc, dev)) add(out.events, rest, n);
  }
  return out;
}
