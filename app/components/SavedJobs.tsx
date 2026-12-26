"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { type SavedJob, useSavedJobs } from "@/hooks/useSavedJobs";
import { formatListed, yearOf } from "@/lib/dates";
import { jobKey } from "@/lib/jobs";
import { headline, pageWidth, primaryButton } from "@/lib/styles";
import { JobList } from "./JobList";

type SavedJobsProps = {
  /** Every job in the feed, or null if the feed could not be read */
  listed: string[] | null;
};

export const SavedJobs = ({ listed }: SavedJobsProps) => {
  const saved = useSavedJobs();
  const [shown, setShown] = useState<SavedJob[] | null>(null);

  // A job taken off the list stays in view until the reader leaves, so a slip
  // can be undone with a second press.
  useEffect(() => {
    setShown((before) => {
      const keys = new Set(saved.map(jobKey));
      const removed = (before ?? []).filter((job) => !keys.has(jobKey(job)));
      return [...saved, ...removed].sort((a, b) => b.savedAt - a.savedAt);
    });
  }, [saved]);

  const jobs = useMemo(() => {
    const inFeed = listed && new Set(listed);
    const thisYear = yearOf(Date.now());
    return (shown ?? []).map((job) => ({
      ...job,
      listedLabel: formatListed(job.savedAt, thisYear),
      note: inFeed && !inFeed.has(jobKey(job)) ? "No longer listed" : "",
    }));
  }, [shown, listed]);

  const count = saved.length;

  return (
    <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
      <h1 className={headline}>
        {/* Only the browser knows the number. */}
        {shown === null
          ? "Saved jobs"
          : `${count || "No"} saved ${count === 1 ? "job" : "jobs"}`}
      </h1>
      <p className="mt-3 max-w-xl text-(--muted) md:mt-4">
        {shown !== null && count === 0
          ? "Press the bookmark next to a job to keep it here."
          : "Kept only in this browser, which may clear them if you stay away for a while."}
      </p>
      <div className="mt-8 md:mt-12">
        <JobList jobs={jobs} verb="Saved" />
      </div>
      {shown?.length === 0 && (
        <Link className={primaryButton} href="/">
          See all jobs
        </Link>
      )}
    </main>
  );
};
