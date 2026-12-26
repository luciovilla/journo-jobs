import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Written into the code once per build. See `cachedFeed` in app/lib/feed.ts.
  env: { BUILD_KEY: String(Date.now()) },
};

export default nextConfig;
