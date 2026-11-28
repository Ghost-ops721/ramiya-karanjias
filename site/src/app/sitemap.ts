import type { MetadataRoute } from "next";
import { getArticleSlugs } from "@/lib/content";
import { getSections } from "@/lib/nav-data";
import { site } from "@/lib/site";

export const revalidate = 3600; // picks up articles added in the admin

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, sections] = await Promise.all([getArticleSlugs(), getSections()]);
  return [
    { url: site.url },
    { url: `${site.url}/topics` },
    ...sections.map((s) => ({ url: `${site.url}/section/${s.id}` })),
    ...slugs.map((slug) => ({ url: `${site.url}/article/${slug}` })),
  ];
}
