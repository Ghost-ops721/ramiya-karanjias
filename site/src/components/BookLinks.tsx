import type { Book } from "@/lib/books";

/** Amazon links to the author's own books. No prices: Amazon changes them. */
export function BookLinks({ books, className = "" }: { books: Book[]; className?: string }) {
  if (!books.length) return null;
  return (
    <aside aria-label="Books by Dr. Karanjia" className={`border border-rule bg-paper-deep/40 p-4 sm:p-5 ${className}`}>
      <p className="kicker mb-3">{books.length > 1 ? "Books by Dr. Karanjia" : "Read more in Dr. Karanjia’s book"}</p>
      <ul className="space-y-5">
        {books.map((b) => (
          <li key={b.asin}>
            <p className="font-display text-xl leading-snug text-ink">{b.title}</p>
            <p className="mt-1 text-[1.05rem] text-ink">{b.credits}</p>
            <p className="mt-1 text-[1.05rem] text-ink-soft">{b.about}</p>
            <p className="mt-1 flex flex-wrap gap-x-6 text-[1.08rem] font-semibold">
              {[["Amazon India", "in"], ["Amazon.com", "com"]].map(([label, tld]) => (
                <a key={tld} href={`https://www.amazon.${tld}/dp/${b.asin}`} target="_blank" rel="noopener noreferrer" aria-label={`${b.title} on ${label}`} className="inline-block py-2">
                  {label} →
                </a>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </aside>
  );
}
