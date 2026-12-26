"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { setUrl, useUrl } from "@/hooks/useUrl";
import { buildCompanySlugs } from "@/lib/companies";
import { type Job, PAGE_SIZE, getCompanyStats, isNewJob } from "@/lib/jobs";
import {
  type JobSearch,
  pageUrl,
  readPage,
  readSearch,
  writeSearch,
} from "@/lib/search";
import { buildSlugs } from "@/lib/slugs";

const TYPING_DELAY_MS = 400;

const EMPTY_SEARCH: JobSearch = {
  title: "",
  company: "",
  location: "",
  newOnly: false,
};

export function useJobFilters(jobs: Job[], serverPage: number) {
  const { path, query } = useUrl(pageUrl("", false, serverPage));

  const slugs = useMemo(
    () => ({
      companies: buildCompanySlugs(jobs.map((job) => job.company)),
      locations: buildSlugs(jobs.map((job) => job.canonicalLocation)),
    }),
    [jobs],
  );

  const { search: urlSearch, unknown } = useMemo(
    () => readSearch(query, slugs),
    [query, slugs],
  );

  // The title box filters as you type and reaches the URL after a short pause.
  const [draft, setDraft] = useState({ value: "", pending: false });
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const typingEntry = useRef(false);

  const showDraft = draft.pending || draft.value.trim() === urlSearch.title;
  const titleFilter = showDraft ? draft.value : urlSearch.title;
  const { company: companyFilter, location: locationFilter } = urlSearch;
  const newOnlyFilter = urlSearch.newOnly;

  // Back, Forward or a link changed the URL, so any unsaved typing is dropped.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the URL changes
  useEffect(() => {
    clearTimeout(typingTimer.current);
    setDraft((d) => (d.pending ? { ...d, pending: false } : d));
  }, [query]);

  useEffect(() => {
    const endTypingEntry = () => {
      typingEntry.current = false;
    };
    window.addEventListener("popstate", endTypingEntry);
    return () => {
      window.removeEventListener("popstate", endTypingEntry);
      clearTimeout(typingTimer.current);
    };
  }, []);

  const saveSearch = (search: JobSearch, mode: "push" | "replace") => {
    clearTimeout(typingTimer.current);
    setDraft({ value: search.title, pending: false });
    setUrl(`/${writeSearch(window.location.search, search, slugs)}`, mode);
  };

  const updateSearch = (change: Partial<JobSearch>) => {
    typingEntry.current = false;
    saveSearch({ ...urlSearch, title: titleFilter, ...change }, "push");
  };

  const handleTitleChange = (value: string) => {
    clearTimeout(typingTimer.current);
    setDraft({ value, pending: true });
    typingTimer.current = setTimeout(() => {
      // One Back press undoes a whole typed search, not one letter at a time.
      saveSearch(
        { ...urlSearch, title: value },
        typingEntry.current ? "replace" : "push",
      );
      typingEntry.current = true;
    }, TYPING_DELAY_MS);
  };

  const handleCompanyChange = (company: string) => {
    const keepsLocation =
      !company ||
      jobs.some(
        (job) =>
          job.company === company && job.canonicalLocation === locationFilter,
      );
    updateSearch({ company, location: keepsLocation ? locationFilter : "" });
  };

  const filteredJobs = useMemo(() => {
    const title = titleFilter.toLowerCase().trim();
    return jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(title) &&
        (!companyFilter || job.company === companyFilter) &&
        (!locationFilter || job.canonicalLocation === locationFilter) &&
        (!newOnlyFilter || isNewJob(job)),
    );
  }, [jobs, titleFilter, companyFilter, locationFilter, newOnlyFilter]);

  const isSearch = Boolean(
    titleFilter.trim() || companyFilter || locationFilter || newOnlyFilter,
  );
  const pageCount = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const page = draft.pending ? 1 : Math.min(readPage(path, query), pageCount);

  const locationOptions = useMemo(
    () =>
      [
        ...new Set(
          jobs
            .filter((job) => !companyFilter || job.company === companyFilter)
            .map((job) => job.canonicalLocation),
        ),
        // A link can pair an employer with a place it has no jobs in. Keep the
        // place in the menu so it still shows what is filtering the list.
        locationFilter,
      ]
        .filter((location, i, all) => location && all.indexOf(location) === i)
        .sort((a, b) => {
          const tail = new Set([
            "Hybrid",
            "Remote",
            "Several, not named",
            "Not given",
          ]);
          const aLast = tail.has(a);
          const bLast = tail.has(b);
          if (aLast !== bLast) return aLast ? 1 : -1;
          return a.localeCompare(b);
        }),
    [jobs, companyFilter, locationFilter],
  );

  const companyStats = useMemo(() => getCompanyStats(jobs), [jobs]);

  return {
    titleFilter,
    companyFilter,
    locationFilter,
    newOnlyFilter,
    unknownFilters: unknown,
    isSearch,
    page,
    pageCount,
    pageJobs: filteredJobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    nextJobs: filteredJobs.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    pageHref: (target: number) => pageUrl(query, isSearch, target),
    filteredJobs,
    locationOptions,
    companyStats,
    handleTitleChange,
    handleCompanyChange,
    handleLocationChange: (location: string) => updateSearch({ location }),
    handleNewOnlyChange: (newOnly: boolean) => updateSearch({ newOnly }),
    clearSearch: () => updateSearch(EMPTY_SEARCH),
    goToPage: (target: number) =>
      setUrl(pageUrl(window.location.search, isSearch, target), "push"),
  };
}
