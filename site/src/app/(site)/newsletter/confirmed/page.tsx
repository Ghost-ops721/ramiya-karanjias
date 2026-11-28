import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Subscription confirmed", robots: { index: false } };

export default function ConfirmedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] text-ink">Thank you, you are subscribed</h1>
      <p className="mt-4 text-[1.15rem] text-ink">
        You will now receive new articles by email. Every email has a link at the bottom to change your topics, unsubscribe, or delete
        your details.
      </p>
      <p className="mt-6 text-[1.1rem]">
        <Link href="/" className="font-semibold">
          ← Back to the website
        </Link>
      </p>
    </div>
  );
}
