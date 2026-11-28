import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NewsletterForm } from "@/components/NewsletterForm";

export const metadata: Metadata = {
  title: "Get new articles by email",
  description: "Subscribe to receive new articles by Dr. Ramiyar P. Karanjia by email.",
};

export default function NewsletterPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Newsletter", href: "/newsletter" }]} />
      <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] text-ink">Get new articles by email</h1>
      <p className="mt-3 text-[1.15rem] text-ink-soft">
        When Dr. Ramiyar P. Karanjia publishes a new article, you will get a short email with a link to read it. It is free, and you can
        unsubscribe with one click from any email.
      </p>
      <div className="mt-7">
        <NewsletterForm />
      </div>
    </div>
  );
}
