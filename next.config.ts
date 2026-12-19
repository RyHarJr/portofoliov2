import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  images: {
    localPatterns: [
      { pathname: "/api/uploads/**" },
      { pathname: "/images/**" },
      { pathname: "/icons/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/images/uploads/:filename",
        destination: "/api/uploads/images/:filename",
      },
    ]
  },
}

export default nextConfig
