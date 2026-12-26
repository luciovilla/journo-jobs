import { unstable_cache } from "next/cache";

import { MOCK_JOBS } from "@/api/jobs/mock";
import { parseJobs } from "@/lib/jobs";

export const JOBS_TAG = "jobs";

export class EmptyFeedError extends Error {}

const fetchFeed = async (): Promise<unknown> => {
  const endpoint = process.env.N8N_JOBS_ENDPOINT;
  const authHeaderName = process.env.N8N_AUTH_HEADER_NAME;
  const authHeaderValue = process.env.N8N_AUTH_HEADER_VALUE;

  if (!endpoint || !authHeaderName || !authHeaderValue) {
    return MOCK_JOBS;
  }

  const upstream = await fetch(endpoint, {
    cache: "no-store",
    headers: { [authHeaderName]: authHeaderValue },
    signal: AbortSignal.timeout(10_000),
  });

  if (!upstream.ok) {
    throw new Error(`Jobs feed returned ${upstream.status}`);
  }

  return upstream.json();
};

// The cache outlives a deploy, so each build keeps its own copy. Otherwise a
// new build would show the jobs from an earlier one.
const cachedFeed = unstable_cache(
  async () => {
    const payload = await fetchFeed();
    // Errors are not cached, so an empty feed is asked for again.
    if (parseJobs(payload).jobs.length === 0) {
      throw new EmptyFeedError("Jobs feed returned no jobs");
    }
    return payload;
  },
  ["jobs-feed", process.env.BUILD_KEY ?? ""],
  { tags: [JOBS_TAG] },
);

/**
 * A page lives as long as the shortest-lived data in it. Reading this gives an
 * error page one minute, so it cannot outlast a brief failure.
 */
export const expireInOneMinute = unstable_cache(
  async () => true,
  ["expire-in-one-minute"],
  { revalidate: 60 },
);

/**
 * All pages share one cached copy of the feed, so they always agree. Pass
 * `fresh` to ask n8n directly.
 */
export const fetchRawJobs = ({ fresh = false } = {}): Promise<unknown> =>
  fresh ? fetchFeed() : cachedFeed();
