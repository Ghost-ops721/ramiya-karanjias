import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSections } from "@/lib/nav-data";
import { getSiteSettings } from "@/lib/site-data";

/** Public header + footer around every public page (and the 404 page). */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const [sections, settings] = await Promise.all([getSections(), getSiteSettings()]);
  return (
    <>
      <SiteHeader sections={sections} contactEmail={settings.contact.email} />
      <main className="flex-1">{children}</main>
      <SiteFooter
        name={settings.name}
        tagline={settings.tagline}
        contactEmail={settings.contact.email}
        contactName={settings.contact.name}
      />
    </>
  );
}
