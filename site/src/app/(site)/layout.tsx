import { Analytics } from "@/components/Analytics";
import { SiteChrome } from "@/components/SiteChrome";
import { ads } from "@/lib/ads";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteChrome>
      {children}
      <Analytics />
      {/* AdSense wants this on every page (site check and review). React moves it into <head>. */}
      {ads.publisher ? (
        <script
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ads.publisher}`}
        />
      ) : null}
    </SiteChrome>
  );
}
