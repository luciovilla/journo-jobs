"use client";

import { useDaysOld } from "@/hooks/useDaysOld";
import { formatChecked } from "@/lib/dates";

export const StaleNotice = ({
  lastChecked,
}: {
  lastChecked: number | null;
}) => {
  const daysOld = useDaysOld(lastChecked);
  if (daysOld === null || lastChecked === null) return null;

  return (
    <p className="mb-8 rounded-[3px] border border-(--warn) bg-(--warn-wash) px-3.5 py-2.5 text-[0.9375rem]">
      <strong className="font-semibold text-(--warn)">
        Last checked {formatChecked(lastChecked)}, {daysOld} days ago.
      </strong>{" "}
      Some of these jobs may have closed, and newer ones may be missing.
    </p>
  );
};
