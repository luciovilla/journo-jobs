"use client";

import { useEffect, useState } from "react";

import { daysBetween } from "@/lib/dates";

/** The feed runs daily, so two days without a run means something is wrong. */
const STALE_AFTER_DAYS = 2;

/** Whole days since the last run, or null while the listings are fresh. */
export const useDaysOld = (lastChecked: number | null) => {
  // The page is cached, so its age has to be worked out in the browser.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  if (now === null || lastChecked === null) return null;
  const days = daysBetween(lastChecked, now);
  return days < STALE_AFTER_DAYS ? null : Math.floor(days);
};
