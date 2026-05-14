import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow qualities used by next/image across hero, products, and categories
    qualities: [75, 80, 85],
  },
};

export default nextConfig;
