export type Book = { asin: string; title: string; credits: string; about: string };

const part = "Stories from the Iranian Epic Shahnameh";
const peshdad: Book = { asin: "B0F2SDBZ1J", title: `${part}, Part 1: Peshdad Dynasty`, credits: "Written by Ramiyar Karanjia. Illustrated by Gulshan Pagdiwala.", about: "The first kings of the Shahnameh, retold in simple story form." };
// Part 2 illustrator confirmed by Dr. Karanjia (Amazon does not list one).
const kayan: Book = { asin: "B0F8VZRVHR", title: `${part}, Part 2: Kayan Dynasty`, credits: "Written by Ramiyar Karanjia. Illustrated by Gulshan Pagdiwala.", about: "The Kayanian kings and the adventures of Rustam." };
const sasan: Book = { asin: "B0FHQ99YTC", title: `${part}, Part 3: Sasan Dynasty`, credits: "Written by Ramiyar Karanjia. Illustrated by Katie Bagli.", about: "The Sasanian kings, with added facts and dates from history." };
const all = [peshdad, kayan, sasan];

const bySlug: Record<string, Book[]> = {
  "books-on-zoroastrian-religion": all,
  "stories-from-the-shahnameh": all,
  "king-hoshang-and-divinity-of-fire": [peshdad],
  "the-rise-and-fall-of-king-jamshed": [peshdad],
  "faridun-and-zohak-the-victory-of-good-over-evil": [peshdad],
  "marriage-of-zal-and-rodabeh": [peshdad], // in King Minocheher's reign
  "sohrab-and-rustam-the-tragic-story": [kayan], // in King Kae Kaus's reign
  "behram-gur-defeats-lions-to-become-the-king": [sasan],
  "the-justice-of-king-nosherwan": [sasan],
  "buzorg-meher-and-the-game-of-chess": [sasan],
};

/** Dr. Karanjia's own books that continue what this article is about. */
export const booksFor = (slug: string, sectionId?: string): Book[] => bySlug[slug] ?? (sectionId === "series" ? [sasan] : []);
