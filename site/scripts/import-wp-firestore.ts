/**
 * Add-only sync of local content into live Firestore, for the WordPress import.
 * Unlike seed-firestore.ts it never overwrites: existing articles and every
 * admin edit to nav (titles, order, removed items) are left untouched.
 *  - articles: creates docs that don't exist yet
 *  - nav: inserts sections/items from nav.ts that are missing, next to their
 *    nav.ts neighbour. Snapshots the old nav into `revisions` first, so the
 *    admin History panel can roll it back.
 * Usage: npx tsx scripts/import-wp-firestore.ts          (dry run)
 *        npx tsx scripts/import-wp-firestore.ts --write
 */
import { existsSync, readFileSync, readdirSync } from "fs";
import { join } from "path";
import assert from "assert";
import matter from "gray-matter";
import { initializeApp, cert, applicationDefault, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { sections as staticSections, type Section } from "../src/lib/nav";
import { excerptFrom, normalizeMarkdown } from "../src/lib/cms-types";

export function mergeNav(live: Section[], wanted: Section[]): { sections: Section[]; added: string[] } {
  const have = new Set(live.flatMap((s) => s.items.flatMap((i) => [i.slug, ...(i.children ?? []).map((c) => c.slug)])));
  const out = live.map((s) => ({ ...s, items: [...s.items] }));
  const added: string[] = [];
  wanted.forEach((ws, idx) => {
    const missing = ws.items.filter((i) => !have.has(i.slug));
    if (!missing.length) return;
    let target = out.find((s) => s.id === ws.id);
    if (!target) {
      target = { ...ws, items: [] };
      const prev = out.findIndex((s) => s.id === wanted[idx - 1]?.id);
      out.splice(prev >= 0 ? prev + 1 : out.length, 0, target);
    }
    for (const item of missing) {
      const before = ws.items[ws.items.indexOf(item) - 1];
      const at = before ? target.items.findIndex((i) => i.slug === before.slug) : -1;
      target.items.splice(before ? (at >= 0 ? at + 1 : target.items.length) : 0, 0, item);
      added.push(`${ws.id}: ${item.slug}`);
    }
  });
  return { sections: out, added };
}

// Self-check: keeps admin renames, inserts next to neighbours, adds new sections in place.
{
  const live: Section[] = [
    { id: "a", title: "A (renamed)", blurb: "", items: [{ title: "x!", slug: "x" }, { title: "z", slug: "z" }] },
    { id: "c", title: "C", blurb: "", items: [] },
  ];
  const wanted: Section[] = [
    { id: "a", title: "A", blurb: "", items: [{ title: "new", slug: "n" }, { title: "x", slug: "x" }, { title: "y", slug: "y" }, { title: "z", slug: "z" }] },
    { id: "b", title: "B", blurb: "", items: [{ title: "b1", slug: "b1" }] },
    { id: "c", title: "C", blurb: "", items: [] },
  ];
  const { sections } = mergeNav(live, wanted);
  assert.deepEqual(sections.map((s) => s.id), ["a", "b", "c"]);
  assert.deepEqual(sections[0].items.map((i) => i.slug), ["n", "x", "y", "z"]);
  assert.equal(sections[0].title, "A (renamed)");
  assert.equal(sections[0].items[1].title, "x!");
  assert.equal(mergeNav(sections, wanted).added.length, 0); // idempotent
}

async function main() {
  const write = process.argv.includes("--write");
  // service-account.json if present, else your own `gcloud auth application-default login`.
  const saPath = join(process.cwd(), "service-account.json");
  const credential = existsSync(saPath) ? cert(JSON.parse(readFileSync(saPath, "utf8"))) : applicationDefault();
  if (!getApps().length) initializeApp({ credential, projectId: "ramiyar-karanjia" });
  const db = getFirestore();

  const dir = join(process.cwd(), "content/articles");
  const existing = new Set((await db.collection("articles").select().get()).docs.map((d) => d.id));
  const toCreate = readdirSync(dir).filter((f) => f.endsWith(".md") && !existing.has(f.slice(0, -3)));
  console.log(`Articles: ${existing.size} in Firestore, ${toCreate.length} to create`);

  const navRef = db.collection("nav").doc("sections");
  const navSnap = await navRef.get();
  const live = (navSnap.data()?.sections ?? []) as Section[];
  const { sections, added } = mergeNav(live, staticSections);
  console.log(`Nav: ${added.length} items to add`);
  added.forEach((a) => console.log("  +", a));

  if (!write) return console.log("\nDry run. Re-run with --write to apply.");

  for (let i = 0; i < toCreate.length; i += 400) {
    const batch = db.batch();
    for (const file of toCreate.slice(i, i + 400)) {
      const slug = file.slice(0, -3);
      const { data, content } = matter(readFileSync(join(dir, file), "utf8"));
      const title = String(data.title ?? slug).replace(/ /g, " ").trim();
      const normalized = normalizeMarkdown(content);
      batch.create(db.collection("articles").doc(slug), {
        slug,
        title,
        content: normalized,
        excerpt: excerptFrom(normalized, title),
        source: data.source ? String(data.source) : null,
        published: true,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: "wp-import",
      });
    }
    await batch.commit();
  }

  if (added.length) {
    if (navSnap.exists) {
      const { updatedAt: _a, updatedBy: _b, ...prev } = navSnap.data()!;
      await db.collection("revisions").add({
        kind: "nav", targetId: "sections", label: "Navigation & sections",
        data: prev, createdAt: FieldValue.serverTimestamp(), createdBy: "wp-import", action: "save",
      });
    }
    const patch = { sections, updatedAt: FieldValue.serverTimestamp(), updatedBy: "wp-import" };
    // Fails instead of clobbering if an admin saved nav since we read it; just re-run.
    if (navSnap.exists) await navRef.update(patch, { lastUpdateTime: navSnap.updateTime! });
    else await navRef.create(patch);
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
