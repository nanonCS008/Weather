import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, // Prevents Leaflet map double-init / "container already initialized" in React 19
};

export default nextConfig;
