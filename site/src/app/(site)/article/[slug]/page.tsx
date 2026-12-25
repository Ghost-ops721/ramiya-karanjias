import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdUnit } from "@/components/AdUnit";
import { ArticleBody } from "@/components/ArticleBody";
import { BookLinks } from "@/components/BookLinks";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comments } from "@/components/Comments";
import { CtaBar } from "@/components/CtaBar";
import { ads, adsOn, planAds } from "@/lib/ads";
import { booksFor } from "@/lib/books";
import { getApprovedComments } from "@/lib/comments";
import { getArticle, getArticleSlugs } from "@/lib/content";
import { breadcrumbsForSlug, findSectionForSlug } from "@/lib/nav-data";
import { getSiteSettings } from "@/lib/site-data";

type Props = { params: Promise<{ slug: string }> };

// Cached until an admin save refreshes it (api/revalidate). An hourly refresh here re-rendered ~270 pages
// for crawlers all day: ~33k ISR writes/day, far past the free plan.
export const revalidate = false;

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const [section, crumbs, settings, comments] = await Promise.all([
    findSectionForSlug(slug),
    breadcrumbsForSlug(slug),
    getSiteSettings(),
    getApprovedComments(slug),
  ]);

  const books = booksFor(slug, section?.id);
  const isBooksPage = slug === "books-on-zoroastrian-religion";
  const plan = planAds(article.content, section?.id);
  const showAds = adsOn && plan.show;
  const parts = showAds && ads.slots.middle ? plan.parts : [article.content];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {showAds ? (
        <script
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ads.publisher}`}
        />
      ) : null}
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article>
          {section ? <p className="kicker mb-3">{section.title}</p> : null}
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.75rem)] leading-tight text-ink">
            {article.title}
          </h1>
          <hr className="paper-rule my-6" />
          {isBooksPage ? <BookLinks books={books} className="mb-8" /> : null}
          <ArticleBody content={parts[0]} />
          {parts[1] ? (
            <>
              <AdUnit key={`middle-${slug}`} slot="middle" className="my-10" />
              <ArticleBody content={parts[1]} />
            </>
          ) : null}
          {isBooksPage ? null : <BookLinks books={books} className="mt-10" />}
          {showAds ? <AdUnit key={`end-${slug}`} slot="end" className="mt-12" /> : null}
          <div className="mt-12">
            <CtaBar
              compact
              contactName={settings.contact.name}
              contactEmail={settings.contact.email}
              contactAddress={settings.contact.address}
            />
          </div>
          <p className="mt-8 border-l-4 border-[var(--btn,var(--ink))] bg-paper-deep/40 px-4 py-3 text-[1.1rem] text-ink">
            Want new articles by email?{" "}
            <Link href="/newsletter" className="font-semibold">
              Subscribe to the newsletter →
            </Link>
          </p>
          <Comments slug={slug} title={article.title} initial={comments} />
        </article>

        <aside className="lg:pt-2">
          <div className="sticky top-4 space-y-6">
            {section ? (
              <div className="border border-rule p-4">
                <p className="kicker mb-3">In this section</p>
                <ul className="space-y-2.5 text-[1.02rem]">
                  {section.items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/article/${item.slug}`}
                        className={item.slug === slug ? "font-semibold text-ink no-underline" : "text-link"}
                        aria-current={item.slug === slug ? "page" : undefined}
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-4">
                  <Link href={`/section/${section.id}`} className="font-semibold">
                    Section overview →
                  </Link>
                </p>
              </div>
            ) : null}
            <div className="border border-rule p-4 text-[1.02rem]">
              <p className="kicker mb-2">Need help finding something?</p>
              <Link href="/topics" className="font-semibold">
                Browse all topics →
              </Link>
            </div>
            {showAds ? <AdUnit key={`side-${slug}`} slot="side" className="hidden lg:block" /> : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
