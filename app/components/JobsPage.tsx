import { notFound } from "next/navigation";

import { EmptyFeedError, expireInOneMinute, fetchRawJobs } from "@/lib/feed";
import { type JobFeed, PAGE_SIZE, parseJobs } from "@/lib/jobs";
import { FeedProblem } from "./FeedProblem";
import { JobsClient } from "./JobsClient";

/** One page of the full list, with its jobs in the HTML. */
export const JobsPage = async ({ page = 1 }: { page?: number }) => {
  let feed: JobFeed;

  try {
    feed = parseJobs(await fetchRawJobs());
  } catch (error) {
    console.error("Jobs feed failed", error);
    await expireInOneMinute();
    return (
      <FeedProblem
        kind={error instanceof EmptyFeedError ? "empty" : "failed"}
      />
    );
  }

  if ((page - 1) * PAGE_SIZE >= feed.jobs.length) notFound();

  return <JobsClient feed={feed} page={page} />;
};
