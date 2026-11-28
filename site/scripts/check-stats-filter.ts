// Self-check for src/lib/stats-filter.ts. Run: npx tsx scripts/check-stats-filter.ts
import assert from "assert";
import { OLDER, viewDay } from "../src/lib/stats-filter";

const day = {
  day: "2026-11-28",
  views: 6,
  visitors: 3,
  pages: { "/": 2, "/article/a": 3, "/article/b": 1 },
  refs: { "(direct)": 2, "google.com": 1 },
  countries: { IN: 4, US: 2 },
  events: { "Audio played · x.mp3": 1 },
  pv: { "IN|mobile|/": 2, "IN|desktop|/article/a": 2, "US|mobile|/article/a": 1, "US|desktop|/article/b": 1 },
  uv: { "IN|mobile": 2, "US|desktop": 1 },
  lv: { "IN|mobile|(direct)": 2, "US|desktop|google.com": 1 },
  ev: { "IN|mobile|Audio played · x.mp3": 1 },
};
const sectionOf = (p: string) => (p === "/article/a" ? "rituals" : p === "/article/b" ? "history" : undefined);

// No filters → plain totals, devices from combos.
const all = viewDay(day, {}, sectionOf);
assert.equal(all.views, 6);
assert.equal(all.visitors, 3);
assert.deepEqual(all.devices, { mobile: 3, desktop: 3 });

// Country filter → views, pages, visitors, sources, clicks all narrowed.
const us = viewDay(day, { country: "US" }, sectionOf);
assert.equal(us.views, 2);
assert.equal(us.visitors, 1);
assert.deepEqual(us.pages, { "/article/a": 1, "/article/b": 1 });
assert.deepEqual(us.refs, { "google.com": 1 });
assert.deepEqual(us.events, {});

// Device + section → only matching combos; visitors not split by page.
const m = viewDay(day, { device: "mobile", section: "rituals" }, sectionOf);
assert.equal(m.views, 1);
assert.equal(m.visitors, null);
assert.deepEqual(m.countries, { US: 1 });

// Page filter.
assert.equal(viewDay(day, { page: "/" }, sectionOf).views, 2);
// Visits from before combos were recorded land in one OLDER row, so lists add up to the total.
const mixed = { ...day, views: 9, countries: { IN: 6, US: 3 }, refs: { "(direct)": 3, "google.com": 1 } };
const mv = viewDay(mixed, {}, sectionOf);
assert.equal(mv.views, 9);
assert.equal(mv.countries[OLDER], 3);
assert.equal(mv.devices[OLDER], 3);
assert.equal(Object.values(mv.pages).reduce((a, b) => a + b, 0), 9);
assert.equal(mv.refs[OLDER], 1);
// Filtering never includes the OLDER row.
assert.equal(viewDay(mixed, { country: "IN" }, sectionOf).countries[OLDER], undefined);
console.log("stats-filter OK");
