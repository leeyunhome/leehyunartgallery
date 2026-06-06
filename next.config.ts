import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        // Cloudflare R2 public domain — replace with actual domain after setup
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        // Custom domain for R2 (set via R2_PUBLIC_URL env)
        protocol: "https",
        hostname: "*.leehyunartgallery.com",
      },
    ],
  },
};

export default nextConfig;
