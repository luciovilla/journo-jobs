import type { Metadata } from "next";

import { SavedJobs } from "@/components/SavedJobs";
import { SiteHeader } from "@/components/SiteHeader";
import { expireInOneMinute, fetchRawJobs } from "@/lib/feed";
import { jobKey, parseJobs } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Saved jobs, Newsroom Jobs",
  description: "Jobs you saved in this browser.",
  robots: { index: false },
};

/** Saved jobs still show without the feed, only not whether they are listed. */
const readListed = async () => {
  try {
    return parseJobs(await fetchRawJobs()).jobs.map(jobKey);
  } catch {
    await expireInOneMinute();
    return null;
  }
};

export default async function SavedPage() {
  return (
    <>
      <SiteHeader current="/saved" />
      <SavedJobs listed={await readListed()} />
    </>
  );
}
