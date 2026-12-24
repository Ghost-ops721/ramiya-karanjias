import { cache } from "react";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import {
  adminDb,
  isFirebaseConfigured,
} from "@/lib/firebase-admin";
import type { ArticleDoc } from "@/lib/cms-types";
import { snapshot } from "@/lib/snapshot";
import { excerptFrom, normalizeMarkdown } from "@/lib/cms-types";

export type Article = {
  slug: string;
  title: string;
  source?: string;
  content: string;
  excerpt: string;
};

const articlesDir = path.join(process.cwd(), "content/articles");

function fromFs(slug: string): Article | null {
  const full = path.join(articlesDir, `${slug}.md`);
  if (!fs.existsSync(full)) return null;
  const raw = fs.readFileSync(full, "utf8");
  const { data, content } = matter(raw);
  const title = String(data.title ?? slug).replace(/\u00a0/g, " ").trim();
  const normalized = normalizeMarkdown(content);
  return {
    slug: String(data.slug ?? slug),
    title,
    source: data.source ? String(data.source) : undefined,
    content: normalized,
    excerpt: excerptFrom(normalized, title),
  };
}

function getFsSlugs(): string[] {
  if (!fs.existsSync(articlesDir)) return [];
  return fs
    .readdirSync(articlesDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

function mapDoc(
  slug: string,
  data: {
    slug?: unknown;
    title?: unknown;
    source?: unknown;
    content?: unknown;
    excerpt?: unknown;
  },
): Article {
  const title = String(data.title ?? slug);
  const content = String(data.content ?? "");
  return {
    slug: String(data.slug ?? slug),
    title,
    source: data.source ? String(data.source) : undefined,
    content,
    // Recomputed, not read from the doc: excerpts stored by older saves contain image markdown.
    excerpt: excerptFrom(content, title),
  };
}

export async function getArticleSlugs(): Promise<string[]> {
  const sn = snapshot();
  if (sn) return Object.keys(sn.articles).filter((id) => sn.articles[id].published !== false);
  if (isFirebaseConfigured()) {
    try {
      const snap = await adminDb().collection("articles").select("published").get();
      // Published only: drafts/trash stay out of the sitemap and static params.
      if (!snap.empty) return snap.docs.filter((d) => d.get("published") !== false).map((d) => d.id);
    } catch (err) {
      console.error("Firestore getArticleSlugs failed, falling back to files:", err);
    }
  }
  return getFsSlugs();
}

/** Cached per request: generateMetadata and the page share one read. */
export const getArticle = cache(async (slug: string): Promise<Article | null> => {
  const sn = snapshot();
  if (sn) {
    const d = sn.articles[slug];
    if (!d) return fromFs(slug);
    return d.published === false ? null : mapDoc(slug, d);
  }
  if (isFirebaseConfigured()) {
    try {
      const doc = await adminDb().collection("articles").doc(slug).get();
      if (doc.exists) {
        const data = doc.data()!;
        if (data.published === false) return null;
        return mapDoc(slug, data);
      }
    } catch (err) {
      console.error("Firestore getArticle failed, falling back to files:", err);
    }
  }
  return fromFs(slug);
});

export async function getArticlesBySlugs(
  slugs: readonly string[],
): Promise<Article[]> {
  const results: Article[] = [];
  for (const slug of slugs) {
    const article = await getArticle(slug);
    if (article) results.push(article);
  }
  return results;
}

export type { ArticleDoc };
