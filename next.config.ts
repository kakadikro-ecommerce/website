import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "kakadikroproduct.s3.ap-south-1.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },

  // OLD IMPLEMENTATION - Kept for reference (incompatible with `output: "export"`).
  // Moved to Cloudflare Pages `public/_redirects`: `/product/:slug /products/:slug 301`
  // async redirects() {
  //   return [
  //     {
  //       source: "/product/:slug",
  //       destination: "/products/:slug",
  //       permanent: true,
  //     },
  //   ];
  // },
};

export default nextConfig;
