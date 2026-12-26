"use client";

import type { filterOptions } from "@/lib/filters";
import { NEW_JOB_DAYS } from "@/lib/jobs";
import type { JobSearch } from "@/lib/search";
import { FilterMenu } from "./FilterMenu";

type JobFiltersProps = {
  search: JobSearch;
  options: ReturnType<typeof filterOptions>;
  onTitleChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onNewOnlyChange: (value: boolean) => void;
};

export const JobFilters = ({
  search,
  options,
  onTitleChange,
  onLocationChange,
  onCompanyChange,
  onNewOnlyChange,
}: JobFiltersProps) => (
  <search className="filters @container flex flex-col gap-y-3 bg-white md:flex-row md:flex-wrap md:items-center md:gap-x-8">
    <label className="flex h-12 min-w-0 items-center gap-3 border-b-[1.5px] border-(--ink) focus-within:border-(--focus) focus-within:shadow-[0_2px_0_var(--focus)] md:flex-1 md:basis-40">
      <span className="sr-only">Search job titles</span>
      <svg
        aria-hidden="true"
        fill="none"
        height="17"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 17 17"
        width="17"
      >
        <circle cx="7" cy="7" r="5" />
        <path d="m11 11 4.5 4.5" />
      </svg>
      <input
        autoComplete="off"
        className="h-full min-w-0 flex-1 text-lg outline-none placeholder:text-(--muted)"
        enterKeyHint="search"
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="Search job titles"
        type="search"
        value={search.title}
      />
    </label>

    <div className="flex min-w-0 items-center gap-x-5 max-w-full @max-[20rem]:flex-wrap md:flex-wrap md:gap-x-8">
      <FilterMenu
        anyCount={options.anyCompanyCount}
        anyLabel="Any employer"
        findLabel="Find an employer"
        label="Employer"
        onChange={onCompanyChange}
        options={options.companies}
        value={search.company}
      />
      <FilterMenu
        anyCount={options.anyPlaceCount}
        anyLabel="Any place"
        findLabel="Find a place"
        label="Place"
        onChange={onLocationChange}
        options={options.places}
        value={search.location}
      />
      <label
        className={`flex h-11 shrink-0 items-center gap-2 whitespace-nowrap ${
          options.newCount > 0 || search.newOnly
            ? "cursor-pointer"
            : "text-(--muted)"
        }`}
      >
        <input
          checked={search.newOnly}
          className="size-4 cursor-[inherit] accent-(--ink)"
          disabled={options.newCount === 0 && !search.newOnly}
          onChange={(event) => onNewOnlyChange(event.target.checked)}
          type="checkbox"
        />
        <span>
          <span className="max-lg:sr-only">Added in </span>
          <span className="inline-block first-letter:uppercase lg:first-letter:normal-case">
            past {NEW_JOB_DAYS} days
          </span>{" "}
          <span className="ml-0.5 text-[0.9375rem] text-(--muted) tabular-nums">
            {options.newCount}
            <span className="sr-only">
              {options.newCount === 1 ? " job" : " jobs"}
            </span>
          </span>
        </span>
      </label>
    </div>
  </search>
);
