import type { NextConfig } from "next";

// Giá, đại lý, bảo hành đọc trực tiếp từ database nên dùng render động thông thường.
const nextConfig: NextConfig = {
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
