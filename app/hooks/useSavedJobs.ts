"use client";

import { useSyncExternalStore } from "react";

import { type RowJob, jobKey } from "@/lib/jobs";

/** A copy of the job, because listings disappear from the feed. */
export type SavedJob = RowJob & { savedAt: number };

const KEY = "saved-jobs";
const NONE: SavedJob[] = [];

const isSavedJob = (value: unknown): value is SavedJob => {
  if (!value || typeof value !== "object") return false;
  const job = value as Record<string, unknown>;
  return (
    typeof job.savedAt === "number" &&
    ["id", "title", "company", "place", "url"].every(
      (key) => typeof job[key] === "string",
    )
  );
};

const parse = (text: string | null): SavedJob[] => {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(value) ? value.filter(isSavedJob) : NONE;
  } catch {
    return NONE;
  }
};

let current: { text: string | null; jobs: SavedJob[] } = {
  text: null,
  jobs: NONE,
};
// Some browsers block storage. Saving then lasts until the page is closed.
let isBlocked = false;

const read = () => {
  if (isBlocked) return current.jobs;
  try {
    const text = window.localStorage.getItem(KEY);
    if (text !== current.text) current = { text, jobs: parse(text) };
  } catch {
    isBlocked = true;
  }
  return current.jobs;
};

const listeners = new Set<() => void>();

const write = (jobs: SavedJob[]) => {
  const text = JSON.stringify(jobs);
  try {
    window.localStorage.setItem(KEY, text);
  } catch {
    isBlocked = true;
  }
  current = { text, jobs };
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Another tab saved or removed a job.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

/** Newest first. Kept in this browser only, so the server has none. */
export const useSavedJobs = () =>
  useSyncExternalStore(subscribe, read, () => NONE);

export const toggleSaved = ({ id, title, company, place, url }: RowJob) => {
  const job = { id, title, company, place, url };
  const saved = read();
  const others = saved.filter((other) => jobKey(other) !== jobKey(job));
  write(
    others.length < saved.length
      ? others
      : [{ ...job, savedAt: Date.now() }, ...saved],
  );
};
