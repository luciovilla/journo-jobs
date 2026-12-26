"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { JOB_BOARDS } from "@/lib/job-boards";
import { type JobFeed, parseJobs } from "@/lib/jobs";
import {
  headline,
  pageWidth,
  primaryButton,
  secondaryButton,
} from "@/lib/styles";
import { JobsClient } from "./JobsClient";
import { SiteHeader } from "./SiteHeader";

const MESSAGES = {
  failed: {
    title: "The listings are not available right now",
    detail:
      "This is a problem on our side, not with your search. You can try again or go to the job boards directly.",
  },
  empty: {
    title: "The job feed came back empty",
    detail:
      "That usually means our update went wrong, not that nobody is hiring. You can try again or go to the job boards directly.",
  },
};

export const FeedProblem = ({ kind }: { kind: keyof typeof MESSAGES }) => {
  const [problem, setProblem] = useState(kind);
  const [loading, setLoading] = useState(true);
  const [clicked, setClicked] = useState(false);
  const [feed, setFeed] = useState<JobFeed | null>(null);

  // This page is cached, so the feed may work again by now. Asking the API
  // directly gets a fresh answer.
  const retry = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/jobs", { cache: "no-store" });
      if (!response.ok) throw new Error(`Jobs API returned ${response.status}`);
      const found = parseJobs(await response.json());
      if (found.jobs.length > 0) setFeed(found);
      setProblem("empty");
    } catch {
      setProblem("failed");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    retry();
  }, [retry]);

  if (feed) return <JobsClient feed={feed} />;

  const { title, detail } = MESSAGES[problem];

  return (
    <>
      <meta content="noindex" name="robots" />
      <SiteHeader current="/" />
      <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
        <h1 className={headline}>{title}</h1>
        <p className="mt-4 max-w-xl">{detail}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            className={primaryButton}
            disabled={loading}
            onClick={() => {
              setClicked(true);
              retry();
            }}
            type="button"
          >
            {loading ? "Trying…" : "Try again"}
          </button>
          <Link className={secondaryButton} href="/job-boards">
            Open the {JOB_BOARDS.length} job boards
          </Link>
        </div>
        <output className="mt-4 block text-(--muted)">
          {clicked && !loading && "Still not working. Please come back later."}
        </output>
      </main>
    </>
  );
};
