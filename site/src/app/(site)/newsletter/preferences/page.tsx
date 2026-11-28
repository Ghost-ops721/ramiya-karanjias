import type { Metadata } from "next";
import { NewsletterPrefs } from "@/components/NewsletterPrefs";

export const metadata: Metadata = { title: "Your newsletter settings", robots: { index: false } };

export default async function PreferencesPage({ searchParams }: { searchParams: Promise<{ e?: string; t?: string }> }) {
  const { e = "", t = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] text-ink">Your newsletter settings</h1>
      <NewsletterPrefs email={e.replace(/ /g, "+")} token={t} />
    </div>
  );
}
