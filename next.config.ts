import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // Profile photos go up to 4MB; the default limit is 1MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
  // The profile page used to live under /more.
  async redirects() {
    return [
      { source: "/more/profile", destination: "/profile", permanent: true },
      {
        source: "/:locale(ar)/more/profile",
        destination: "/:locale/profile",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
