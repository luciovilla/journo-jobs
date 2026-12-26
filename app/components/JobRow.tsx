"use client";

import { useState } from "react";

import type { RowJob } from "@/lib/jobs";
import { quietRowButton } from "@/lib/styles";
import { SaveButton } from "./SaveButton";

const Highlight = ({ text, match }: { text: string; match: string }) => {
  const start = match ? text.toLowerCase().indexOf(match.toLowerCase()) : -1;
  if (start < 0) return text;
  const end = start + match.length;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
};

type JobRowProps = {
  job: RowJob;
  match: string;
  /** A warning about the listing */
  note?: string;
};

export const JobRow = ({ job, match, note }: JobRowProps) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: job.title,
      text: `${job.title} at ${job.company}`,
      url: job.url,
    };

    if (navigator.share && navigator.canShare?.(shareData)) {
      // Closing the share sheet rejects, and that is not an error.
      await navigator.share(shareData).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(job.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center py-3.5 md:gap-x-4 md:py-3">
      <div>
        <h3 className="text-[1.125rem] leading-6 font-medium tracking-[-0.01em] wrap-anywhere md:text-xl md:leading-7">
          {job.url ? (
            // The link covers the row, so the whole row opens the job.
            <a
              className="marker after:absolute after:inset-0 visited:text-(--muted)"
              href={job.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Highlight match={match} text={job.title} />
              <span className="sr-only">, opens in a new tab</span>
            </a>
          ) : (
            <Highlight match={match} text={job.title} />
          )}
        </h3>
        <p className="mt-0.5 text-[0.9375rem] leading-6 text-(--muted)">
          {job.company}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {job.place}
          {note && (
            <>
              <span aria-hidden="true"> · </span>
              <span className="sr-only">, </span>
              <span className="text-(--warn)">{note}</span>
            </>
          )}
        </p>
      </div>
      <div className="relative -mr-3.5 flex">
        {job.url && (
          <button
            aria-label={copied ? "Link copied" : `Share ${job.title}`}
            className={`${quietRowButton} hidden md:grid`}
            onClick={handleShare}
            title="Share"
            type="button"
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="17"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.6"
              viewBox="0 0 17 17"
              width="17"
            >
              {copied ? (
                <path d="m3 9 4 4 7.5-8.5" />
              ) : (
                <path d="M8.5 10.5v-9M5.3 4.3l3.2-2.8 3.2 2.8M5 7H3v8.5h11V7h-2" />
              )}
            </svg>
          </button>
        )}
        <SaveButton job={job} />
      </div>
    </li>
  );
};
