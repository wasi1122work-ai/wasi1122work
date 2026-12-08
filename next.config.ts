import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Deployed to Cloudflare Pages via @cloudflare/next-on-pages, which
  // handles the build output. Keep the default output mode here.
};

export default nextConfig;
