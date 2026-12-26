import Link from "next/link";

import { JOB_BOARDS } from "@/lib/job-boards";
import { primaryButton, textLink } from "@/lib/styles";

/** Follows the headline, which already says what was not found. */
export const NoMatches = ({ onClear }: { onClear: () => void }) => (
  <div className="border-t border-(--line) pt-8">
    <p className="max-w-xl text-lg">
      We only search job titles. Try a shorter word or fewer filters, or{" "}
      <Link className={textLink} href="/job-boards">
        see {JOB_BOARDS.length} other job boards
      </Link>
      .
    </p>
    <button className={`${primaryButton} mt-6`} onClick={onClear} type="button">
      Clear search
    </button>
  </div>
);
