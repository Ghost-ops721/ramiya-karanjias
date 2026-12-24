import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TopicBrowser } from "@/components/TopicBrowser";
import { getSections } from "@/lib/nav-data";

// Cached until an admin save refreshes it (api/revalidate). An hourly refresh here re-rendered ~270 pages
// for crawlers all day: ~33k ISR writes/day, far past the free plan.
export const revalidate = false;

export const metadata: Metadata = {
  title: "All topics",
  description: "Search and browse every article on this site.",
};

export default async function TopicsPage() {
  // Built from the menu (1 read) instead of every article (260+ reads): the menu lists every published article.
  const sections = await getSections();
  const topics = [
    ...sections.flatMap((s) => s.items.map((i) => ({ slug: i.slug, title: i.title, section: s.title }))),
    { slug: "about", title: "About", section: null },
  ];

  return (
    <div className="fade-mount mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "All topics", href: "/topics" },
        ]}
      />

      <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] text-ink">
        All topics
      </h1>
      <p className="mt-3 max-w-2xl text-[1.15rem] text-ink-soft">
        Search by name, or browse the full A–Z list below.
      </p>

      <div className="mt-8">
        <TopicBrowser topics={topics} />
      </div>
    </div>
  );
}
