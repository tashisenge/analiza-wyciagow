import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      // mBank CSV exports with padded descriptions exceed the 1 MB default.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
