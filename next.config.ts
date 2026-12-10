import type { NextConfig } from "next";

// Set the LAN hostname or IP in .env.local when testing on another device.
const devOrigin = process.env.PORTFOLIO_DEV_ORIGIN;

const nextConfig: NextConfig = {
  allowedDevOrigins: devOrigin ? [devOrigin] : undefined,
};

export default nextConfig;
