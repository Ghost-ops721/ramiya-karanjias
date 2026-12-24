import type { MetadataRoute } from "next";
import { getSections } from "@/lib/nav-data";
import { site } from "@/lib/site";

export const revalidate = 86400; // picks up articles added in the admin (daily is plenty for Google)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // From the menu (1 read): it lists every published article; "about" lives in the header.
  const sections = await getSections();
  const slugs = ["about", ...sections.flatMap((s) => s.items.map((i) => i.slug))];
  return [
    { url: site.url },
    { url: `${site.url}/topics` },
    { url: `${site.url}/newsletter` },
    { url: `${site.url}/privacy` },
    ...sections.map((s) => ({ url: `${site.url}/section/${s.id}` })),
    ...slugs.map((slug) => ({ url: `${site.url}/article/${slug}` })),
  ];
}
