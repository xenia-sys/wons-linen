import type { NextConfig } from "next";
const config: NextConfig = {
  images: {
    // Each distinct (image, width, quality, format) is one Vercel Image Transformation
    // when it is not cached. Product photos rarely change, so cache optimized copies for
    // 31 days (the default is 4 hours) and keep the set of generated variants small.
    // A changed photo gets a new storage path, so a long cache never shows a stale image.
    minimumCacheTTL: 2678400,
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256, 384],
    qualities: [75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "imgjlzoodxggihhljojf.supabase.co",
        pathname: "/storage/v1/object/public/product-images/**",
      },
      {
        protocol: "https",
        hostname: "imgjlzoodxggihhljojf.supabase.co",
        pathname: "/storage/v1/object/public/storefront-images/**",
      },
    ],
  },
};
export default config;
