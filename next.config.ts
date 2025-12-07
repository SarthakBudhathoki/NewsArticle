import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    allowedDevOrigins: ["*"], // allow LAN device previews
  },
  // ensure server routes explicitly use Node runtime when needed
  serverComponentsExternalPackages: ["crypto"],
};

export default nextConfig;
