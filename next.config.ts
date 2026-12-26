import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 產生純靜態網頁，之後可直接放上 GitHub Pages
  output: "export",
  // GitHub Pages 的網址帶有儲存庫名稱，由部署流程設定；本機開發時為空
  basePath: process.env.BASE_PATH ?? "",
  // 產生 events/index.html，讓 GitHub Pages 直接開啟或重新整理子頁面時找得到檔案
  trailingSlash: true,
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
