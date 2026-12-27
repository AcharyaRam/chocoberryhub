import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Until the home page exists (Phase 3), the front door opens the style board.
  async redirects() {
    return [{ source: "/", destination: "/style-board", permanent: false }];
  },
};

export default nextConfig;
