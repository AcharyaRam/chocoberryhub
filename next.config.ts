import os from "node:os";
import type { NextConfig } from "next";

const lanHosts = Object.values(os.networkInterfaces())
  .flat()
  .filter((info): info is os.NetworkInterfaceInfo => Boolean(info && !info.internal && info.family === "IPv4"))
  .map((info) => info.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: lanHosts,
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  // The saved cache once kept serving old styles in the preview, even after a restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  poweredByHeader: false,
  // The desserts were at /menu until 29 December 2026. Not permanent, or browsers would never forget it.
  async redirects() {
    return [
      { source: "/menu", destination: "/desserts", permanent: false },
      { source: "/menu/:slug", destination: "/desserts/:slug", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nobody can show this site inside theirs.
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
