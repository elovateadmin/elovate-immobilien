import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "stately-darksalmon-cat-75.hostingersite.com",
        pathname: "/wp-content/uploads/**",
        search: "",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverComponentsHmrCache: false,
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
