const ZONE = "America/New_York";
const DAY_MS = 24 * 60 * 60 * 1000;

export const yearOf = (time: number) =>
  new Date(time).toLocaleDateString("en-US", {
    year: "numeric",
    timeZone: ZONE,
  });

export const formatListed = (time: number | null, thisYear: string) =>
  time === null
    ? "on an unknown day"
    : new Date(time).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: yearOf(time) === thisYear ? undefined : "numeric",
        timeZone: ZONE,
      });

/**
 * Reads a date written by an employer. "30+ Days Ago" is not a date, because
 * nobody knows which day it was counted from.
 */
export const readEmployerDate = (value: string): number | null => {
  if (/ago|day/i.test(value)) return null;
  const time = Date.parse(value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? value);
  return Number.isNaN(time) ? null : time;
};

/** A day for the header, such as "Dec 25" */
export const formatCheckedDay = (time: number) =>
  new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: ZONE,
  });

export const formatChecked = (time: number) => {
  const text = new Date(time).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: ZONE,
  });
  return `${text} ET`;
};

/** A calendar day in New York that sorts as text, such as "2026-12-07". */
export const dayKey = (time: number) =>
  new Date(time).toLocaleDateString("en-CA", { timeZone: ZONE });

export const daysBetween = (from: number, to: number) => (to - from) / DAY_MS;
