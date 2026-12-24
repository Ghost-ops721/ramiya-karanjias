import { cache } from "react";
import { adminDb, isFirebaseConfigured } from "@/lib/firebase-admin";
import { snapshot } from "@/lib/snapshot";

/** What visitors see of a comment: never the email address. */
export type PublicComment = {
  id: string;
  parent: string | null;
  name: string;
  text: string;
  createdAt: string; // ISO
  isAuthor: boolean;
};

/** Approved comments for an article, oldest first (like WordPress). */
export const getApprovedComments = cache(async (slug: string): Promise<PublicComment[]> => {
  const sn = snapshot();
  if (sn) return [...(sn.comments[slug] ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!isFirebaseConfigured()) return [];
  try {
    const snap = await adminDb().collection("comments").where("slug", "==", slug).where("status", "==", "approved").get();
    return snap.docs
      .map((d) => {
        const c = d.data();
        return {
          id: d.id,
          parent: c.parent ?? null,
          name: String(c.name ?? ""),
          text: String(c.text ?? ""),
          createdAt: c.createdAt?.toDate?.().toISOString() ?? new Date(0).toISOString(),
          isAuthor: c.isAuthor === true,
        };
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (err) {
    console.error("Firestore comments read failed:", err);
    return [];
  }
});
