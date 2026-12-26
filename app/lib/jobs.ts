import {
  dayKey,
  daysBetween,
  formatListed,
  readEmployerDate,
  yearOf,
} from "./dates";
import { formatPlace, isUnnamedPlace } from "./places";

export type RawJob = {
  id?: number | string | null;
  url?: string | null;
  company?: string | null;
  location?: string | null;
  updated_at?: string | null;
  first_published?: string | null;
  title?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  [key: string]: unknown;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  url: string;
  /** What the row prints, such as "Remote, US" */
  place: string;
  /** What the place filter groups by */
  canonicalLocation: string;
  /** When this board first had the job */
  listedAt: number | null;
  listedLabel: string;
};

export type JobFeed = {
  jobs: Job[];
  /** When the newest collection ran */
  lastChecked: number | null;
};

function pickString(source: RawJob, keys: string[], fallback = ""): string {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return fallback;
}

function pickId(source: RawJob, keys: string[], fallback: string): string {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
}

function toArray(payload: unknown): RawJob[] {
  if (Array.isArray(payload)) {
    return payload.filter((item): item is RawJob =>
      Boolean(item && typeof item === "object"),
    );
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const obj = payload as Record<string, unknown>;
  const candidates = [
    "jobs",
    "data",
    "results",
    "items",
    "listings",
    "records",
  ];

  for (const key of candidates) {
    const value = obj[key];
    if (Array.isArray(value)) {
      return value.filter((item): item is RawJob =>
        Boolean(item && typeof item === "object"),
      );
    }
  }

  return [];
}

function readTime(value: unknown): number | null {
  const time = typeof value === "string" ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? null : time;
}

function normalizeJob(raw: RawJob, index: number, thisYear: string) {
  const id = pickId(raw, ["id", "jobId", "uuid", "slug"], `job-${index}`);
  const title = pickString(
    raw,
    ["title", "jobTitle", "position", "role", "name"],
    "Untitled role",
  );
  const company = pickString(
    raw,
    ["company", "companyName", "employer", "organization"],
    "Unknown company",
  );
  const city = pickString(raw, ["city"]);
  const state = pickString(raw, ["state", "region"]);
  const country = pickString(raw, ["country"]);

  const fallbackLocation = [city, state, country].filter(Boolean).join(", ");
  const location = pickString(
    raw,
    ["location", "jobLocation", "place"],
    fallbackLocation,
  );

  const url = pickString(raw, [
    "url",
    "jobUrl",
    "link",
    "applyUrl",
    "apply_link",
  ]);

  const employerDate = readEmployerDate(
    pickString(raw, ["updated_at"]) ||
      pickString(raw, ["first_published", "firstPublished"]),
  );
  const listedAt = readTime(raw.createdAt);

  const job: Job = {
    id,
    title,
    company,
    url,
    place: formatPlace(location, title, company),
    canonicalLocation: canonicalizeLocation(location),
    listedAt,
    listedLabel: formatListed(listedAt, thisYear),
  };

  return {
    job,
    listedDay: listedAt === null ? "" : dayKey(listedAt),
    employerTime: employerDate ?? 0,
  };
}

export function canonicalizeLocation(location: string): string {
  if (isUnnamedPlace(location)) return "Several, not named";

  const normalized = location
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/,\s*/g, ", ")
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (normalized.includes("remote")) {
    return "Remote";
  }

  if (
    normalized.includes("district of columbia") ||
    (normalized.includes("washington") && normalized.includes("dc"))
  ) {
    return "Washington, DC";
  }

  if (
    normalized.includes("baltimore") &&
    (normalized.includes(" md") ||
      normalized.includes(", md") ||
      normalized.includes("maryland"))
  ) {
    return "Baltimore, MD";
  }

  if (normalized.includes("maryland")) {
    return "Maryland";
  }

  if (normalized.includes("london")) {
    return "London, UK";
  }

  if (normalized.includes("philadelphia")) {
    return "Philadelphia, PA";
  }

  if (normalized.includes("arlington")) {
    return "Arlington, VA";
  }

  if (normalized.includes("virginia")) {
    return "Virginia";
  }

  if (normalized.includes("new york")) {
    return "New York";
  }

  if (normalized.includes("atlanta")) {
    return "Atlanta, GA";
  }

  return location.trim() || "Not given";
}

/** Newest on this board first. Within a day, newest employer date first. */
export function parseJobs(payload: unknown): JobFeed {
  const rows = toArray(payload);
  const checks = rows
    .map((row) => readTime(row.updatedAt))
    .filter((time) => time !== null);
  const lastChecked =
    checks.length > 0 ? checks.reduce((a, b) => Math.max(a, b)) : null;
  const thisYear = yearOf(lastChecked ?? Date.now());

  const jobs = rows
    .map((row, index) => normalizeJob(row, index, thisYear))
    .sort(
      (a, b) =>
        b.listedDay.localeCompare(a.listedDay) ||
        b.employerTime - a.employerTime,
    )
    .map(({ job }) => job);

  return { jobs, lastChecked };
}

export const PAGE_SIZE = 25;
export const NEW_JOB_DAYS = 7;

export function isNewJob(job: Job): boolean {
  return (
    job.listedAt !== null &&
    daysBetween(job.listedAt, Date.now()) < NEW_JOB_DAYS
  );
}

export function getCompanyStats(
  jobs: Job[],
): Array<{ company: string; count: number }> {
  const counts = new Map<string, number>();

  for (const job of jobs) {
    const current = counts.get(job.company) ?? 0;
    counts.set(job.company, current + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([company, count]) => ({ company, count }));
}
