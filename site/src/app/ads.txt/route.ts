import { ads } from "@/lib/ads";

export const dynamic = "force-static";

/** Tells ad buyers (and AdSense's site check) that Google may sell ads here. */
export function GET() {
  const line = ads.publisher ? `google.com, ${ads.publisher}, DIRECT, f08c47fec0942fa0` : "# no ad sellers";
  return new Response(`${line}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
