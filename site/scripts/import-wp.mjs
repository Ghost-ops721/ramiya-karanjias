/**
 * One-off: import every WordPress post/page not yet in content/articles from a
 * WP backup (content.json from the public REST API). Never overwrites a file.
 * Usage: node scripts/import-wp.mjs /path/to/wp-backup/content.json
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import TurndownService from "turndown";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const articlesDir = path.join(__dirname, "../content/articles");
const manifestPath = path.join(__dirname, "../content/_manifest.json");
const SKIP = new Set(["home-page"]); // old WP front page → redirected to "/"

const backup = process.argv[2];
if (!backup) throw new Error("Usage: node scripts/import-wp.mjs <content.json>");

const turndown = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
turndown.addRule("wordpressImages", {
  filter: "img",
  replacement(_c, node) {
    const src = (node.getAttribute("src") || "").replace("ramiyarkaranjia.wordpress.com", "ramiyarkaranjia.com");
    return src ? `\n\n![](${src.split("?")[0]})\n\n` : "";
  },
});

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ").trim();

const yaml = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

const posts = JSON.parse(fs.readFileSync(backup, "utf8"));
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const known = new Set(manifest.map((m) => m.slug));
const imported = [];

for (const p of posts) {
  const file = path.join(articlesDir, `${p.slug}.md`);
  if (SKIP.has(p.slug) || known.has(p.slug) || fs.existsSync(file)) continue;
  const title = decode(p.title);
  const source = p.URL.replace(/^http:/, "https:");
  const html = p.content
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "");
  const md = turndown.turndown(html).replace(/\n{3,}/g, "\n\n").trim();
  fs.writeFileSync(file, `---\ntitle: ${yaml(title)}\nsource: ${yaml(source)}\nslug: ${yaml(p.slug)}\n---\n\n${md}\n`);
  manifest.push({ slug: p.slug, title, source, chars: md.length });
  imported.push({ slug: p.slug, title, date: p.date, type: p.type });
}

// Every WP URL (incl. ones already imported earlier) must be in the manifest: redirects are built from it.
for (const p of posts) {
  const m = manifest.find((x) => x.slug === p.slug);
  if (m && !m.source) m.source = p.URL.replace(/^http:/, "https:");
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
fs.writeFileSync(path.join(__dirname, "../content/_wp-imported.json"), JSON.stringify(imported, null, 2) + "\n");
console.log(`Imported ${imported.length} articles; manifest now ${manifest.length}.`);
