import { getArticle, getArticleSlugs } from "@/lib/content";

export const dynamic = "force-static";

/** slug → title + excerpt of every published article, for the Cloudflare functions (comment emails, newsletters). */
export async function GET() {
  const out: Record<string, { title: string; excerpt: string }> = {};
  for (const slug of await getArticleSlugs()) {
    const a = await getArticle(slug);
    if (a) out[slug] = { title: a.title, excerpt: a.excerpt };
  }
  return Response.json(out);
}
