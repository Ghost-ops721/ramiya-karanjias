import Link from "next/link";
import type { Article } from "@/lib/content";

export function ArticleCard({
  article,
  kicker,
  large = false,
  prefetch,
}: {
  article: Article;
  kicker?: string;
  large?: boolean;
  /** false for non-navigable previews (admin Appearance page). */
  prefetch?: boolean;
}) {
  return (
    // Whole card is clickable (the title link stretches over it); a soft border shows on hover, like the section cards.
    <article
      className={`relative -m-4 rounded-sm border border-transparent p-4 transition-colors hover:border-rule hover:bg-paper-deep/50 focus-within:border-ink ${
        large ? "sm:col-span-2" : ""
      }`}
    >
      {kicker ? <p className="kicker mb-2">{kicker}</p> : null}
      <h2
        className={`font-display leading-snug text-ink ${
          large ? "text-[1.85rem] sm:text-[2.2rem]" : "text-[1.35rem] sm:text-[1.5rem]"
        }`}
      >
        <Link
          href={`/article/${article.slug}`}
          prefetch={prefetch}
          className="text-ink no-underline after:absolute after:inset-0 after:content-[''] hover:text-accent"
        >
          {article.title}
        </Link>
      </h2>
      <p
        className={`mt-2 text-ink-soft ${
          large ? "text-[1.15rem] leading-relaxed" : "text-[1.05rem] leading-relaxed"
        }`}
      >
        {article.excerpt}
      </p>
      <p className="mt-3">
        <Link
          href={`/article/${article.slug}`}
          prefetch={prefetch}
          className="relative text-[1.05rem] font-semibold text-link no-underline hover:text-accent"
          tabIndex={-1}
        >
          Read this article →
        </Link>
      </p>
    </article>
  );
}
