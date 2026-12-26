"use client";

import { toggleSaved, useSavedJobs } from "@/hooks/useSavedJobs";
import { type RowJob, jobKey } from "@/lib/jobs";
import { quietRowButton, rowButton } from "@/lib/styles";
import { BookmarkIcon } from "./BookmarkIcon";

export const SaveButton = ({ job }: { job: RowJob }) => {
  const saved = useSavedJobs().some((other) => jobKey(other) === jobKey(job));

  return (
    <button
      aria-label={`Save ${job.title}`}
      aria-pressed={saved}
      className={`grid ${saved ? rowButton : quietRowButton}`}
      onClick={() => toggleSaved(job)}
      title={saved ? "Saved" : "Save"}
      type="button"
    >
      <BookmarkIcon filled={saved} />
    </button>
  );
};
