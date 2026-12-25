/** Google AdSense. Everything stays off (no script, no cookies, no boxes) while these are empty. */
export const ads: { publisher: string; slots: { middle: string; end: string; side: string } } = {
  // "pub-" + 16 digits, from AdSense → Account. Fill first: it publishes /ads.txt, which proves the site is ours.
  publisher: "pub-7746352429142923",
  // Ad unit numbers, from AdSense → Ads → By ad unit. Fill after Google approves the site.
  slots: { middle: "", end: "", side: "" },
};

export const adsOn = Object.values(ads.slots).some(Boolean);

// Prayer texts are recited from the page: no ad in the middle of them.
const PRAYER_SECTIONS = ["audio", "tamam-khordeh-avesta", "yashts"];
const MIN_WORDS = 150; // Google forbids ads on pages with little content
const MIN_WORDS_MIDDLE = 600;

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Which ads an article gets, and the article text split where the middle ad goes. */
export function planAds(content: string, sectionId?: string): { show: boolean; parts: string[] } {
  const words = wordCount(content);
  const show = words >= MIN_WORDS;
  if (words < MIN_WORDS_MIDDLE || PRAYER_SECTIONS.includes(sectionId ?? "")) return { show, parts: [content] };

  // Only ever split just before a heading, the one nearest the middle, so no paragraph or list is cut.
  const half = content.length / 2;
  const cuts = [...content.matchAll(/^#{1,4} /gm)]
    .map((m) => m.index)
    .filter((i) => i > content.length * 0.25 && i < content.length * 0.75)
    .sort((a, b) => Math.abs(a - half) - Math.abs(b - half));
  return { show, parts: cuts.length ? [content.slice(0, cuts[0]), content.slice(cuts[0])] : [content] };
}
