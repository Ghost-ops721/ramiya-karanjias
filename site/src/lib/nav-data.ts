import { cache } from "react";
import {
  sections as fallbackSections,
  homeFeatured as fallbackHomeFeatured,
  type NavItem,
  type Section,
} from "@/lib/nav";
import { adminDb, isFirebaseConfigured } from "@/lib/firebase-admin";
import { snapshot } from "@/lib/snapshot";

export type { NavItem, Section };

// One Firestore read of nav/sections per request, shared by header, page and breadcrumbs.
const navDoc = cache(async () => {
  const sn = snapshot();
  if (sn) return sn.nav ?? undefined;
  if (!isFirebaseConfigured()) return undefined;
  try {
    return (await adminDb().collection("nav").doc("sections").get()).data();
  } catch (err) {
    console.error("Firestore nav read failed:", err);
    return undefined;
  }
});

export async function getSections(): Promise<Section[]> {
  const data = await navDoc();
  return Array.isArray(data?.sections) && data.sections.length > 0 ? (data.sections as Section[]) : fallbackSections;
}

export async function getHomeFeatured(): Promise<readonly string[]> {
  const data = await navDoc();
  return Array.isArray(data?.homeFeatured) && data.homeFeatured.length > 0 ? (data.homeFeatured as string[]) : fallbackHomeFeatured;
}

export async function findSectionForSlug(
  slug: string,
): Promise<Section | undefined> {
  const sections = await getSections();
  return sections.find((s) => s.items.some((i) => i.slug === slug));
}

export async function breadcrumbsForSlug(
  slug: string,
): Promise<{ label: string; href: string }[]> {
  const crumbs: { label: string; href: string }[] = [
    { label: "Home", href: "/" },
  ];
  const section = await findSectionForSlug(slug);
  if (section) {
    crumbs.push({ label: section.title, href: `/section/${section.id}` });
    const item = section.items.find((i) => i.slug === slug);
    if (item) crumbs.push({ label: item.title, href: `/article/${slug}` });
  } else if (slug === "about") {
    crumbs.push({ label: "About", href: "/article/about" });
  }
  return crumbs;
}
