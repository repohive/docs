import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/billing", destination: "/billing-and-entitlements", permanent: true },
    ];
  },
};

export default nextConfig;
