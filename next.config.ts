import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
  async redirects() {
    return [
      { source: "/bourses", destination: "/nos-actions#aides-scolaires", permanent: true },
      { source: "/nos-actions/bourses", destination: "/nos-actions#aides-scolaires", permanent: true },
    ];
  },
};

export default nextConfig;
