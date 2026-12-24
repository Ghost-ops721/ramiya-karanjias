import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_HOSTS = new Set(["ramiyarkaranjia.com", "www.ramiyarkaranjia.com"]);
const ADMIN_ORIGIN = "https://admin.ramiyarkaranjia.com";

const isAdminPath = (p: string) => p === "/admin" || p.startsWith("/admin/");

/**
 * admin.<domain>/x  → serves /admin/x (clean URLs, never indexed).
 * <domain>/admin/x  → redirects to admin.<domain>/x.
 * Any other host (localhost, *.vercel.app previews) uses /admin/x as-is.
 */
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;

  if (host.startsWith("admin.")) {
    const url = req.nextUrl.clone();
    if (isAdminPath(pathname)) {
      url.pathname = pathname.slice("/admin".length) || "/";
      return NextResponse.redirect(url, 308);
    }
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (PUBLIC_HOSTS.has(host) && isAdminPath(pathname)) {
    return NextResponse.redirect(`${ADMIN_ORIGIN}${pathname.slice("/admin".length) || "/"}${search}`, 308);
  }
}

export const config = {
  // Runs ONLY for the admin host and /admin paths. Matching every public page made this run ~60k times/day
  // (almost all crawlers), which alone pushed the site past Vercel's free plan.
  matcher: [
    // admin host: everything except API routes, Next internals and files (has a dot)
    { source: "/((?!api/|_next/|.*\\.).*)", has: [{ type: "host", value: "admin\\..*" }] },
    "/admin",
    "/admin/:path*",
  ],
};
