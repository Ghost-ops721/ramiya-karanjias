import type { NextConfig } from "next";
import path from "path";

// Static site for Cloudflare Pages: `next build` writes out/. Old-WordPress redirects and admin headers
// are written to out/_redirects and out/_headers by scripts/cloudflare-files.mjs (export has no redirects()).
const nextConfig: NextConfig = {
  output: "export",
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
