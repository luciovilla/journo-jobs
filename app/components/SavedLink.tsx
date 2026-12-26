"use client";

import Link from "next/link";

import { useSavedJobs } from "@/hooks/useSavedJobs";
import { navLink } from "@/lib/styles";
import { BookmarkIcon } from "./BookmarkIcon";

/** Appears with the first saved job, so the header stays short until then. */
export const SavedLink = ({ isCurrent }: { isCurrent: boolean }) => {
  const count = useSavedJobs().length;
  if (count === 0 && !isCurrent) return null;

  return (
    <Link
      aria-current={isCurrent ? "page" : undefined}
      className={navLink}
      href="/saved"
    >
      <span className="mr-1 inline-block align-[-3px] sm:hidden">
        <BookmarkIcon filled={count > 0} />
      </span>
      <span className="max-sm:sr-only">Saved </span>
      {count}
    </Link>
  );
};
