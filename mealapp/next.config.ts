import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mode classique (sans Cache Components) : plus simple pour démarrer, pages dynamiques via cookies()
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
