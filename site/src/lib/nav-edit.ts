import type { Section } from "@/lib/nav";

// ponytail: nested `children` menu items are unused in live data, so these ignore them.

/** The section whose menu lists this article (only published articles are in the menu). */
export function sectionOf(sections: Section[], slug: string): Section | undefined {
  return sections.find((s) => s.items.some((i) => i.slug === slug));
}

/**
 * Put `slug` in section `sectionId` with menu label `label`: keeps its place if it's
 * already there, otherwise goes to the top (newest first). Removed from every other
 * section. `sectionId = null` takes it out of the menu (draft / trash).
 */
export function placeInNav(sections: Section[], slug: string, sectionId: string | null, label: string): Section[] {
  return sections.map((s) => {
    const here = s.items.some((i) => i.slug === slug);
    if (s.id !== sectionId) return here ? { ...s, items: s.items.filter((i) => i.slug !== slug) } : s;
    if (here) return { ...s, items: s.items.map((i) => (i.slug === slug ? { ...i, title: label } : i)) };
    return { ...s, items: [{ title: label, slug }, ...s.items] };
  });
}

/** Copy of `list` with item `i` moved by `delta` (−1 up, +1 down); no-op at the ends. */
export function move<T>(list: T[], i: number, delta: number): T[] {
  const j = i + delta;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
