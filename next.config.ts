import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 產生純靜態網頁，之後可直接放上 GitHub Pages
  output: "export",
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
