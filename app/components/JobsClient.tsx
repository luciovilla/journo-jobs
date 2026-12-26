"use client";

import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";

import { useJobFilters } from "@/hooks/useJobFilters";
import { formatCheckedDay } from "@/lib/dates";
import type { JobFeed } from "@/lib/jobs";
import { headline, pageWidth, textLink } from "@/lib/styles";
import { Headline } from "./Headline";
import { JobFilters } from "./JobFilters";
import { JobList } from "./JobList";
import { NoMatches } from "./NoMatches";
import { ContinuedFrom, Pagination } from "./Pagination";
import { SiteHeader } from "./SiteHeader";
import { StaleNotice } from "./StaleNotice";
import { UrlSync } from "./UrlSync";

type JobsClientProps = {
  feed: JobFeed;
  /** The page the server rendered. After that, the address decides. */
  page?: number;
};

export const JobsClient = ({
  feed: { jobs, lastChecked },
  page: serverPage = 1,
}: JobsClientProps) => {
  const {
    search,
    unknownFilters,
    isSearch,
    page,
    pageCount,
    pageJobs,
    nextJobs,
    pageHref,
    filteredJobs,
    options,
    handleTitleChange,
    handleCompanyChange,
    handleLocationChange,
    handleNewOnlyChange,
    clearSearch,
    goToPage,
  } = useJobFilters(jobs, serverPage, lastChecked);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const count = filteredJobs.length;

  // Pages change without a page load, so the tab title has to follow.
  useEffect(() => {
    document.title = page > 1 ? `Newsroom Jobs, page ${page}` : "Newsroom Jobs";
  }, [page]);

  // On a phone the filters stay in reach, so a choice can come from far down.
  const fromTheTop =
    <T,>(change: (value: T) => void) =>
    (value: T) => {
      change(value);
      window.scrollTo(0, 0);
    };

  const clear = () => {
    clearSearch();
    // The button is about to disappear, so keep keyboard users here.
    headingRef.current?.focus();
  };

  const openPage = (target: number) => {
    // Show the new page first, or the scroll is measured on the old one.
    flushSync(() => goToPage(target));
    // Page one starts at the headline. Later pages pick up at the list.
    const start = target === 1 ? headingRef.current : listRef.current;
    start?.focus({ preventScroll: true });
    if (target === 1) window.scrollTo(0, 0);
    else start?.scrollIntoView();
  };

  return (
    <>
      <UrlSync />
      <SiteHeader current="/" />
      <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
        <h1
          aria-describedby="about-list"
          className={headline}
          ref={headingRef}
          tabIndex={-1}
        >
          <Headline count={count} search={search} />
        </h1>
        <p
          className="mt-3 mb-7 text-base text-(--muted) md:mt-4 md:mb-10"
          id="about-list"
        >
          {isSearch ? (
            count > 0 && (
              <button
                className={`${textLink} cursor-pointer`}
                onClick={clear}
                type="button"
              >
                Clear search
              </button>
            )
          ) : (
            <>
              From {options.companies.length} employers
              {lastChecked !== null &&
                `, checked ${formatCheckedDay(lastChecked)}`}
              .
            </>
          )}
        </p>

        <StaleNotice lastChecked={lastChecked} />
        <JobFilters
          onCompanyChange={fromTheTop(handleCompanyChange)}
          onLocationChange={fromTheTop(handleLocationChange)}
          onNewOnlyChange={fromTheTop(handleNewOnlyChange)}
          onTitleChange={handleTitleChange}
          options={options}
          search={search}
        />

        {unknownFilters.length > 0 && (
          <p className="mt-3 bg-(--panel) px-3.5 py-2.5 text-[0.9375rem]">
            We have no open jobs right now for{" "}
            <strong>{unknownFilters.join(" or ")}</strong>, so that part of the
            link was left out.
          </p>
        )}

        <output className="sr-only">
          {isSearch && `${count} ${count === 1 ? "job" : "jobs"} found`}
        </output>

        <section
          aria-label={
            pageCount > 1 ? `Jobs, page ${page} of ${pageCount}` : "Jobs"
          }
          className="mt-8 scroll-mt-8 outline-none md:mt-12"
          ref={listRef}
          tabIndex={-1}
        >
          {page > 1 && (
            <ContinuedFrom
              onPage={openPage}
              page={page}
              pageCount={pageCount}
              pageHref={pageHref}
            />
          )}
          <div>
            {count > 0 ? (
              <JobList jobs={pageJobs} match={search.title.trim()} />
            ) : (
              <NoMatches onClear={clear} />
            )}
          </div>
        </section>

        <Pagination
          jobCount={count}
          nextJobs={nextJobs}
          onPage={openPage}
          page={page}
          pageCount={pageCount}
          pageHref={pageHref}
        />
      </main>
    </>
  );
};
