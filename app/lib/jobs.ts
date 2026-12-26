import {
  dayKey,
  daysBetween,
  formatListed,
  readEmployerDate,
  yearOf,
} from "./dates";
import { formatPlace, isUnnamedPlace } from "./places";

/** One row of the n8n feed */
type RawJob = {
  id?: number | string | null;
  url?: string | null;
  company?: string | null;
  location?: string | null;
  updated_at?: string | null;
  first_published?: string | null;
  title?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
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

/** What a row needs to show and open a job */
export type RowJob = Pick<Job, "id" | "title" | "company" | "place" | "url">;

/** Survives a job leaving the feed and coming back with a new id. */
export const jobKey = ({ id, url }: Pick<RowJob, "id" | "url">) => url || id;

export type JobFeed = {
  jobs: Job[];
  /** When the newest collection ran */
  lastChecked: number | null;
};

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toArray(payload: unknown): RawJob[] {
  if (!Array.isArray(payload)) return [];
  return payload.filter((item): item is RawJob =>
    Boolean(item && typeof item === "object"),
  );
}

function readTime(value: unknown): number | null {
  const time = typeof value === "string" ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? null : time;
}

function normalizeJob(raw: RawJob, index: number, thisYear: string) {
  const id =
    typeof raw.id === "number" && Number.isFinite(raw.id)
      ? String(raw.id)
      : text(raw.id, `job-${index}`);
  const title = text(raw.title, "Untitled role");
  const company = text(raw.company, "Unknown company");
  const location = text(raw.location);
  const url = text(raw.url);

  const employerDate = readEmployerDate(
    text(raw.updated_at) || text(raw.first_published),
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

function canonicalizeLocation(location: string): string {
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

  return normalized === "tbd" ? "Not given" : location.trim() || "Not given";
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

export function isNewJob(job: Job, now: number): boolean {
  return job.listedAt !== null && daysBetween(job.listedAt, now) < NEW_JOB_DAYS;
}
