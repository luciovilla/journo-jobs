import type { MouseEvent, ReactNode } from "react";

import { type Job, PAGE_SIZE } from "@/lib/jobs";

type PageLinkProps = {
  page: number;
  pageHref: (page: number) => string;
  onPage: (page: number) => void;
};

const PageLink = ({
  children,
  className,
  current,
  onPage,
  page,
  pageHref,
  rel,
}: PageLinkProps & {
  children: ReactNode;
  className: string;
  current?: boolean;
  rel?: "next" | "prev";
}) => {
  const handleClick = (event: MouseEvent) => {
    // The jobs are already here, so only a new tab needs a real page load.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onPage(page);
  };

  return (
    <a
      aria-current={current ? "page" : undefined}
      className={className}
      href={pageHref(page)}
      onClick={handleClick}
      rel={rel}
    >
      {children}
    </a>
  );
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/**
 * The first and last page, and the pages around this one. 0 marks a gap. A long
 * list always fills seven places, so the numbers stay put from page to page.
 */
const pagesToShow = (page: number, pageCount: number) => {
  if (pageCount <= 7) return range(1, pageCount);
  if (page <= 4) return [...range(1, 5), 0, pageCount];
  if (page >= pageCount - 3) return [1, 0, ...range(pageCount - 4, pageCount)];
  return [1, 0, page - 1, page, page + 1, 0, pageCount];
};

/** "Added Dec 22 to Dec 7", so readers know if the next page is worth it. */
const daysOf = (jobs: Job[]) => {
  const days = jobs
    .filter((job) => job.listedAt !== null)
    .map((job) => job.listedLabel);
  if (days.length === 0) return null;
  const [first, last] = [days[0], days[days.length - 1]];
  return first === last ? `Added ${first}` : `Added ${first} to ${last}`;
};

/** Opens every page after the first, like a story that jumps from page one. */
export const ContinuedFrom = ({
  page,
  pageCount,
  ...link
}: PageLinkProps & { pageCount: number }) => (
  <p className="mb-7 text-[0.9375rem] leading-6 md:mb-9 md:grid md:grid-cols-[11rem_minmax(0,1fr)]">
    <span className="mr-3 text-(--muted) md:mr-0">
      Page {page} of {pageCount}
    </span>
    <span>
      <PageLink
        {...link}
        className="-my-2.5 inline-block py-2.5 font-medium underline underline-offset-3 hover:decoration-2"
        page={page - 1}
        rel="prev"
      >
        Continued from page {page - 1}
      </PageLink>
    </span>
  </p>
);

type PaginationProps = PageLinkProps & {
  pageCount: number;
  jobCount: number;
  nextJobs: Job[];
};

export const Pagination = ({
  page,
  pageCount,
  jobCount,
  nextJobs,
  ...link
}: PaginationProps) => {
  if (pageCount < 2) return null;

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, jobCount);
  const nextDays = daysOf(nextJobs);

  return (
    <nav
      aria-label="Pages of jobs"
      className="border-t border-(--line) pt-7 md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:pt-9"
    >
      <p className="text-[0.9375rem] leading-6 text-(--muted) md:pt-1">
        {first === last ? first : `${first}–${last}`} of {jobCount}
      </p>
      <div className="flex flex-col gap-x-8 gap-y-5 md:flex-row md:items-start md:justify-between">
        {page < pageCount ? (
          <PageLink
            {...link}
            className="group block py-1 md:py-0"
            page={page + 1}
            rel="next"
          >
            <span className="marker text-2xl leading-8 font-semibold tracking-tight">
              Continued on page {page + 1}
              <span aria-hidden="true"> →</span>
            </span>
            {nextDays && (
              <span className="mt-1 block text-[0.9375rem] text-(--muted)">
                {nextDays}
              </span>
            )}
          </PageLink>
        ) : (
          <p className="py-1 text-2xl leading-8 font-semibold tracking-tight md:py-0">
            End of the list
          </p>
        )}
        <ul className="-ml-3.5 flex flex-wrap tabular-nums md:shrink-0 md:flex-nowrap md:-mt-1.5 md:-mr-3.5 md:ml-0">
          {pagesToShow(page, pageCount).map((n, i) => (
            <li key={n || `gap-${i}`}>
              {n === 0 ? (
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-10 items-center justify-center text-(--muted)"
                >
                  …
                </span>
              ) : (
                <PageLink
                  {...link}
                  className="inline-flex h-11 w-10 items-center justify-center text-base text-(--muted) underline-offset-6 hover:text-(--ink) hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-(--ink) aria-[current=page]:underline aria-[current=page]:decoration-2"
                  current={n === page}
                  page={n}
                >
                  <span className="sr-only">Page </span>
                  {n}
                </PageLink>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};
