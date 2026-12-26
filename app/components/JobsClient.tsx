"use client";

import { useRef } from "react";

import { useJobFilters } from "@/hooks/useJobFilters";
import { formatCheckedDay } from "@/lib/dates";
import type { JobFeed } from "@/lib/jobs";
import { headline, pageWidth, textLink } from "@/lib/styles";
import { Headline } from "./Headline";
import { JobFilters } from "./JobFilters";
import { JobList } from "./JobList";
import { NoMatches } from "./NoMatches";
import { Pagination } from "./Pagination";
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
    titleFilter,
    companyFilter,
    locationFilter,
    newOnlyFilter,
    unknownFilters,
    isSearch,
    page,
    pageCount,
    pageJobs,
    pageHref,
    filteredJobs,
    locationOptions,
    companyStats,
    handleTitleChange,
    handleCompanyChange,
    handleLocationChange,
    handleNewOnlyChange,
    clearSearch,
    goToPage,
  } = useJobFilters(jobs, serverPage);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const count = filteredJobs.length;
  const search = {
    title: titleFilter,
    company: companyFilter,
    location: locationFilter,
    newOnly: newOnlyFilter,
  };

  const clear = () => {
    clearSearch();
    // The button is about to disappear, so keep keyboard users here.
    headingRef.current?.focus();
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
          {page > 1 && `Page ${page} of ${pageCount}. `}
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
              From {companyStats.length} employers
              {lastChecked !== null &&
                `, checked ${formatCheckedDay(lastChecked)}`}
              .
            </>
          )}
        </p>

        <StaleNotice lastChecked={lastChecked} />
        <JobFilters
          companyFilter={companyFilter}
          companyStats={companyStats}
          locationFilter={locationFilter}
          locationOptions={locationOptions}
          newOnlyFilter={newOnlyFilter}
          onCompanyChange={handleCompanyChange}
          onLocationChange={handleLocationChange}
          onNewOnlyChange={handleNewOnlyChange}
          onTitleChange={handleTitleChange}
          titleFilter={titleFilter}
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

        <div className="mt-8 md:mt-12">
          {count > 0 ? (
            <JobList jobs={pageJobs} match={titleFilter.trim()} />
          ) : (
            <NoMatches onClear={clear} />
          )}
        </div>

        <Pagination
          onPage={(target) => {
            goToPage(target);
            window.scrollTo(0, 0);
            headingRef.current?.focus({ preventScroll: true });
          }}
          page={page}
          pageCount={pageCount}
          pageHref={pageHref}
        />
      </main>
    </>
  );
};
