/**
 * Import the old WordPress comments (from the WordPress.com export) into Firestore `comments`.
 * Doc ids are `wp-<id>`, so re-running never duplicates; existing docs are never overwritten.
 * Usage: npx tsx scripts/import-wp-comments.mts <export.xml>           (dry run)
 *        npx tsx scripts/import-wp-comments.mts <export.xml> --write
 */
import { readFileSync } from "fs";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { Timestamp, getFirestore } from "firebase-admin/firestore";

const [file, flag] = process.argv.slice(2);
if (!file) throw new Error("Usage: import-wp-comments.mts <export.xml> [--write]");
const AUTHOR_EMAIL = "ramiyark@gmail.com";

// The export has characters a strict XML parser rejects, so read the few fields we need directly.
const xml = readFileSync(file, "utf8");
const field = (tag: string, s: string) =>
  (s.match(new RegExp(`<wp:${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</wp:${tag}>`)) ?? [])[1] ?? "";

const decode = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

type Row = { id: string; data: Record<string, unknown> };
const rows: Row[] = [];
for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
  const slug = field("post_name", item);
  for (const [, c] of item.matchAll(/<wp:comment>([\s\S]*?)<\/wp:comment>/g)) {
    if (field("comment_approved", c) !== "1") continue;
    const parent = field("comment_parent", c);
    const email = field("comment_author_email", c).trim();
    rows.push({
      id: `wp-${field("comment_id", c)}`,
      data: {
        slug,
        parent: parent && parent !== "0" ? `wp-${parent}` : null,
        name: decode(field("comment_author", c)) || "Anonymous",
        email,
        text: decode(field("comment_content", c)),
        status: "approved",
        isAuthor: email.toLowerCase() === AUTHOR_EMAIL,
        createdAt: Timestamp.fromDate(new Date(`${field("comment_date_gmt", c).replace(" ", "T")}Z`)),
        source: "wordpress",
      },
    });
  }
}

const ids = new Set(rows.map((r) => r.id));
const orphans = rows.filter((r) => r.data.parent && !ids.has(r.data.parent as string));
console.log(`${rows.length} comments on ${new Set(rows.map((r) => r.data.slug)).size} articles; ${rows.filter((r) => r.data.parent).length} replies; ${rows.filter((r) => r.data.isAuthor).length} by the author; orphan replies: ${orphans.length}`);
console.log("sample:", JSON.stringify({ ...rows[0].data, email: "(hidden)" }).slice(0, 300));

if (flag !== "--write") {
  console.log("\nDry run. Re-run with --write to import.");
} else {
  initializeApp({ credential: applicationDefault(), projectId: "ramiyar-karanjia" });
  const db = getFirestore();
  let created = 0;
  for (const r of rows) {
    try {
      await db.collection("comments").doc(r.id).create(r.data);
      created++;
    } catch (e) {
      if ((e as { code?: number }).code !== 6) throw e; // 6 = already exists: skip
    }
  }
  console.log(`Imported ${created} new comments (${rows.length - created} were already there).`);
}
