// Self-check for src/lib/nav-edit.ts. Run: npx tsx scripts/check-nav-edit.ts
import assert from "assert";
import { move, placeInNav, sectionOf } from "../src/lib/nav-edit";

const nav = [
  { id: "a", title: "A", blurb: "", items: [{ title: "x", slug: "x" }, { title: "y", slug: "y" }] },
  { id: "b", title: "B", blurb: "", items: [{ title: "z", slug: "z" }] },
];
const slugs = (s: typeof nav, id: string) => s.find((x) => x.id === id)!.items.map((i) => i.slug);

// Publish new article → top of its section.
assert.deepEqual(slugs(placeInNav(nav, "n", "b", "N"), "b"), ["n", "z"]);
// Re-save in same section → keeps its place, label updated.
const relabel = placeInNav(nav, "y", "a", "Y!");
assert.deepEqual(slugs(relabel, "a"), ["x", "y"]);
assert.equal(relabel[0].items[1].title, "Y!");
// Move to another section → gone from old, top of new.
const moved = placeInNav(nav, "x", "b", "x");
assert.deepEqual(slugs(moved, "a"), ["y"]);
assert.deepEqual(slugs(moved, "b"), ["x", "z"]);
// Unpublish → out of the menu everywhere.
assert.equal(sectionOf(placeInNav(nav, "x", null, "x"), "x"), undefined);
// Input untouched.
assert.deepEqual(slugs(nav, "a"), ["x", "y"]);
// move(): up, down, no-op at ends.
assert.deepEqual(move([1, 2, 3], 1, -1), [2, 1, 3]);
assert.deepEqual(move([1, 2, 3], 1, 1), [1, 3, 2]);
assert.deepEqual(move([1, 2, 3], 0, -1), [1, 2, 3]);
console.log("nav-edit OK");
