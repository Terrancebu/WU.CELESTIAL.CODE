import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 預覽模式：只有明確設 DEMO_MODE=1 而且沒有資料庫時才開（見 src/lib/demo.ts）
  // 原「會員」頁改為「收費」
  async redirects() {
    return [{ source: "/member", destination: "/pricing", permanent: true }];
  },
  env: {
    NEXT_PUBLIC_DEMO_MODE: process.env.DEMO_MODE === "1" && !process.env.DATABASE_URL ? "1" : "",
  },
  partialPrefetching: true,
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
