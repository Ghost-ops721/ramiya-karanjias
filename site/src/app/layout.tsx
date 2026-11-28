import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Literata } from "next/font/google";
import { getSiteSettings } from "@/lib/site-data";
import { themeToCssVars } from "@/lib/theme";
import "./globals.css";

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: `${settings.name} - Zoroastrian religion & Iranian history`,
      template: `%s · ${settings.name}`,
    },
    description: settings.tagline,
    keywords: (settings.linkWords ?? []).map((w) => w.label),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${literata.variable} h-full`}
      // Theme from the admin's Appearance page, applied server-side (no flash).
      style={themeToCssVars(settings.theme!) as CSSProperties}
    >
      <body className="flex min-h-full flex-col font-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
