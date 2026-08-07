import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Default is 1MB — real-world patient/entry list uploads (thousands of
    // rows) routinely exceed that. Raised well above what we've seen so far.
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
