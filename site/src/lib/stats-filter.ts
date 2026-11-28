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
/** List key for visits counted before country/device/page details were recorded (not filterable). */
export const OLDER = "__older";
const add = (m: Record<string, number>, k: string, n: number) => (m[k] = (m[k] ?? 0) + n);
const split = (key: string) => {
  const [cc, dev, ...rest] = key.split("|");
  return { cc, dev, rest: rest.join("|") };
};

const total = (m: Record<string, number>) => Object.values(m).reduce((n, v) => n + Number(v), 0);
/** Adds an OLDER row for whatever the detailed combos don't cover, so every list adds up to the total. */
const withOlder = (m: Record<string, number>, all: number) => {
  const rest = all - total(m);
  return rest > 0 ? { ...m, [OLDER]: rest } : m;
};

/**
 * One day's numbers. Lists always come from the "country|device|…" combos (the same data the filters
 * use), so a list and its dropdown always agree. Without filters, views/visitors are the full totals
 * and visits from before combos were recorded show up as one OLDER row in each list.
 */
export function viewDay(d: DayStats, f: Filters, sectionOf: (path: string) => string | undefined): DayView {
  if (!hasFilter(f)) {
    const c = combos(d, f, sectionOf);
    return {
      day: d.day,
      views: d.views,
      visitors: d.visitors,
      pages: withOlder(c.pages, d.views),
      countries: withOlder(c.countries, d.views),
      devices: withOlder(c.devices, d.views),
      refs: withOlder(c.refs, total(d.refs)),
      events: withOlder(c.events, total(d.events)),
    };
  }
  return combos(d, f, sectionOf);
}

function combos(d: DayStats, f: Filters, sectionOf: (path: string) => string | undefined): DayView {
  const devices: Record<string, number> = {};
  const who = (cc: string, dev: string) => (!f.country || cc === f.country) && (!f.device || dev === f.device);
  const where = (p: string) => (!f.page || p === f.page) && (!f.section || sectionOf(p) === f.section);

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
