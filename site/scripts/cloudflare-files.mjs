// Writes out/_redirects and out/_headers for Cloudflare Pages after `next build`.
// Cloudflare applies redirects BEFORE serving files, so no catch-all like "/:y/:m/:d/:slug":
// it would also catch /_next/static/chunks/x.js. Years are listed instead (WordPress posts: 2016-2026).
import { readFileSync, writeFileSync } from "fs";

const slugs = JSON.parse(readFileSync("content/_manifest.json", "utf8")).map((m) => m.slug);
const years = Array.from({ length: 11 }, (_, i) => 2016 + i);

const redirects = [
  ...years.flatMap((y) => [`/${y}/:m/:d/:slug /article/:slug 301`, `/${y}/:m /topics 301`, `/${y} /topics 301`]),
  ...slugs.map((s) => `/${s} /article/${s} 301`),
  "/home-page / 301",
  "/feed / 301",
  "/category/* /topics 301",
  "/tag/* /topics 301",
  // bookmarks to the old editor address (now /admin/edit?slug=…)
  "/admin/articles/:slug /admin/edit?slug=:slug 301",
];
// Cloudflare matches the path exactly, and WordPress links end in "/": each rule is also written with a trailing slash.
const withSlash = redirects.flatMap((r) => {
  const [from, ...rest] = r.split(" ");
  return from.endsWith("*") ? [r] : [r, [`${from}/`, ...rest].join(" ")];
});
// Fixed paths first: Cloudflare counts every rule after the first placeholder/splat as dynamic (100 max).
const isDynamic = (r) => /[:*]/.test(r.split(" ")[0]);
withSlash.sort((a, b) => isDynamic(a) - isDynamic(b));
writeFileSync("out/_redirects", withSlash.join("\n") + "\n");

writeFileSync(
  "out/_headers",
  `/admin
  X-Robots-Tag: noindex, nofollow
/admin/*
  X-Robots-Tag: noindex, nofollow
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
const dynamic = withSlash.filter(isDynamic).length;
if (withSlash.length - dynamic > 2000 || dynamic > 100) throw new Error(`too many redirects for Cloudflare Pages: ${withSlash.length - dynamic} static, ${dynamic} dynamic`);
console.log(`_redirects: ${withSlash.length} rules (${dynamic} dynamic)`);
