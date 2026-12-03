import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // Aircraft photos (and other uploads) are served from the API's storage.
    remotePatterns: apiUrl ? [new URL("/storage/**", apiUrl)] : [],
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // Profile photos go up to 4MB and membership documents up to 10MB; the
    // default limit is 1MB.
    serverActions: { bodySizeLimit: "11mb" },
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
