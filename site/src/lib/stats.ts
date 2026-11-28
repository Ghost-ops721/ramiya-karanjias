/** Visitor stats: one Firestore doc per day, `stats/{YYYY-MM-DD}` (India time). */

export type DayStats = {
  day: string;
  views: number;
  visitors: number;
  pages: Record<string, number>;
  refs: Record<string, number>;
  countries: Record<string, number>;
  events: Record<string, number>;
  /** Combos for filtering, keyed "country|device|path", "country|device" (visitors), "country|device|source", "country|device|event". */
  pv: Record<string, number>;
  uv: Record<string, number>;
  lv: Record<string, number>;
  ev: Record<string, number>;
};

/** YYYY-MM-DD in India time, the readers' (and Dr. Karanjia's) day. */
export function istDay(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

/** The last `n` days, oldest first, ending today (IST). */
export function lastDays(n: number, today = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => istDay(new Date(today.getTime() - (n - 1 - i) * 86_400_000)));
}

/** Only real public pages are counted, which also keeps junk out of the stats. */
export const TRACKED_PATH = /^\/(?:(?:article|section)\/[a-z0-9-]{1,140}|topics)?$/;

export const EVENT_NAMES = { audio: "Audio played", email: "Email clicked", outbound: "Outside link" } as const;
