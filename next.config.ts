import type { NextConfig } from "next";

import { SITE_URL } from "./app/lib/site";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // Keep the existing authenticated n8n refresh and API clients working.
        source: "/:path((?!api(?:/|$)|_next/|_vercel/).*)",
        has: [{ type: "host", value: "jobs\\.luciovilla\\.com" }],
        destination: `${SITE_URL}/:path`,
        permanent: true,
      },
    ];
  },
  // Written into the code once per build. See `cachedFeed` in app/lib/feed.ts.
  env: { BUILD_KEY: String(Date.now()) },
};

export default nextConfig;
