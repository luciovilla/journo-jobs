import { type Job, isNewJob } from "./jobs";
import type { JobSearch } from "./search";

/** One choice in a filter, and how many jobs it leads to */
export type Option = { name: string; label: string; count: number };

const NOT_PLACES = ["Several, not named", "Not given"];

export const matchesSearch = (
  job: Job,
  { title, company, location, newOnly }: JobSearch,
  now: number,
) =>
  job.title.toLowerCase().includes(title.toLowerCase().trim()) &&
  (!company || job.company === company) &&
  (!location || job.canonicalLocation === location) &&
  (!newOnly || isNewJob(job, now));

/** Most jobs first. Choices that lead nowhere are left out. */
const countBy = (
  jobs: Job[],
  nameOf: (job: Job) => string,
  chosen: string,
): Option[] => {
  // A link can hold a choice that has no jobs. Keep it, so it can be seen.
  const counts = new Map<string, number>(chosen ? [[chosen, 0]] : []);
  for (const job of jobs) {
    const name = nameOf(job);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, label: name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

/**
 * The choices left in each filter. Every count respects the other filters, so
 * it is the number of jobs the reader gets by choosing it.
 */
export const filterOptions = (jobs: Job[], search: JobSearch, now: number) => {
  const without = (change: Partial<JobSearch>) =>
    jobs.filter((job) => matchesSearch(job, { ...search, ...change }, now));

  const anyCompany = without({ company: "" });
  const anyPlace = without({ location: "" });
  const places = countBy(
    anyPlace,
    (job) => job.canonicalLocation,
    search.location,
  );
  const isPlace = ({ name }: Option) => !NOT_PLACES.includes(name);

  return {
    anyCompanyCount: anyCompany.length,
    companies: countBy(anyCompany, (job) => job.company, search.company),
    anyPlaceCount: anyPlace.length,
    places: [
      ...places.filter(isPlace),
      ...places.filter((option) => !isPlace(option)),
    ],
    newCount: without({ newOnly: true }).length,
  };
};
