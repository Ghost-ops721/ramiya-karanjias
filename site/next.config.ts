import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

// Every old WordPress URL → its article, so Google rankings and old links survive the move.
const wpSlugs: string[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, "content/_manifest.json"), "utf8"),
).map((m: { slug: string }) => m.slug);

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug", destination: "/article/:slug", permanent: true },
      ...wpSlugs.map((slug) => ({ source: `/${slug}`, destination: `/article/${slug}`, permanent: true })),
      { source: "/home-page", destination: "/", permanent: true },
      { source: "/feed", destination: "/", permanent: true },
      { source: "/:y(\\d{4})/:m(\\d{2})", destination: "/topics", permanent: true },
      { source: "/:y(\\d{4})", destination: "/topics", permanent: true },
      { source: "/category/:path*", destination: "/topics", permanent: true },
      { source: "/tag/:path*", destination: "/topics", permanent: true },
    ];
  },
  turbopack: {
    root: path.join(__dirname),
  },
  // Keep firebase-admin outside the Turbopack bundle so jose/jwks-rsa
  // resolve correctly on Vercel Node serverless (dynamic admin routes).
  serverExternalPackages: ["firebase-admin", "jose", "jwks-rsa"],
};

export default nextConfig;
