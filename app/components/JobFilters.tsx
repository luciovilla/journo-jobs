"use client";

import { NEW_JOB_DAYS } from "@/lib/jobs";

type JobFiltersProps = {
  titleFilter: string;
  companyFilter: string;
  locationFilter: string;
  locationOptions: string[];
  companyStats: Array<{ company: string; count: number }>;
  newOnlyFilter: boolean;
  onTitleChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onCompanyChange: (value: string) => void;
  onNewOnlyChange: (value: boolean) => void;
};

const menu = (chosen: boolean) =>
  `field-sizing-content h-11 max-w-40 min-w-0 cursor-pointer truncate pr-5 text-base underline-offset-6 hover:underline md:max-w-52 ${
    chosen ? "font-semibold" : ""
  }`;

export const JobFilters = ({
  titleFilter,
  companyFilter,
  locationFilter,
  locationOptions,
  companyStats,
  newOnlyFilter,
  onTitleChange,
  onLocationChange,
  onCompanyChange,
  onNewOnlyChange,
}: JobFiltersProps) => (
  <search className="flex flex-wrap items-center gap-x-5 gap-y-3 min-[360px]:gap-x-6 md:gap-x-8">
    <label className="flex h-12 min-w-0 basis-full items-center gap-3 border-b-[1.5px] border-(--ink) focus-within:border-(--focus) focus-within:shadow-[0_2px_0_var(--focus)] md:flex-1 md:basis-0">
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
        value={titleFilter}
      />
    </label>

    <select
      aria-label="Employer"
      className={menu(Boolean(companyFilter))}
      onChange={(event) => onCompanyChange(event.target.value)}
      value={companyFilter}
    >
      <option value="">{companyFilter ? "Any employer" : "Employer"}</option>
      {companyStats.map(({ company, count }) => (
        <option key={company} value={company}>
          {company} ({count})
        </option>
      ))}
    </select>

    <select
      aria-label="Place"
      className={menu(Boolean(locationFilter))}
      onChange={(event) => onLocationChange(event.target.value)}
      value={locationFilter}
    >
      <option value="">{locationFilter ? "Any place" : "Place"}</option>
      {locationOptions.map((location) => (
        <option key={location} value={location}>
          {location}
        </option>
      ))}
    </select>

    <label className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap">
      <input
        checked={newOnlyFilter}
        className="size-4 cursor-pointer accent-(--ink)"
        onChange={(event) => onNewOnlyChange(event.target.checked)}
        type="checkbox"
      />
      <span>
        <span className="max-lg:sr-only">Added in </span>
        <span className="inline-block first-letter:uppercase lg:first-letter:normal-case">
          past {NEW_JOB_DAYS} days
        </span>
      </span>
    </label>
  </search>
);
