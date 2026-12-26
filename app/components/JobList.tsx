import type { Job } from "@/lib/jobs";
import { JobRow } from "./JobRow";

/** Jobs arrive newest first, so each day is one run of neighbors. */
const groupByDay = (jobs: Job[]) => {
  const days: Job[][] = [];
  for (const job of jobs) {
    const day = days.at(-1);
    if (day?.[0].listedLabel === job.listedLabel) day.push(job);
    else days.push([job]);
  }
  return days;
};

/**
 * Each day is dated once, in the margin, like a page of a newspaper. Only the
 * first says "Added"; the rest follow from it.
 */
export const JobList = ({ jobs, match }: { jobs: Job[]; match: string }) =>
  groupByDay(jobs).map((day, index) => {
    const { id, listedLabel } = day[0];
    return (
      <section
        aria-labelledby={`day-${id}`}
        className="border-t border-(--line) pt-7 pb-5 first:border-t-0 first:pt-0 md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:pt-9 md:pb-7 md:first:pt-0"
        key={id}
      >
        <h2
          className="mb-2 text-[0.9375rem] leading-6 font-semibold first-letter:uppercase md:sticky md:top-8 md:mb-0 md:self-start md:pt-3"
          id={`day-${id}`}
        >
          {index === 0 && "Added "}
          {listedLabel}
        </h2>
        <ul>
          {day.map((job) => (
            <JobRow job={job} key={job.id} match={match} />
          ))}
        </ul>
      </section>
    );
  });
