import { findCompany } from "./companies";
import { findBySlug, slugify } from "./slugs";

export type JobSearch = {
  title: string;
  company: string;
  location: string;
  newOnly: boolean;
};

export type SearchSlugs = {
  companies: Map<string, string>;
  locations: Map<string, string>;
};

/** Reads a search from the query string. `unknown` lists what matched nothing. */
export const readSearch = (
  query: string,
  slugs: SearchSlugs,
): { search: JobSearch; unknown: string[] } => {
  const params = new URLSearchParams(query);
  const companyParam = params.get("company")?.trim() ?? "";
  const locationParam = params.get("location")?.trim() ?? "";
  const company = companyParam && findCompany(slugs.companies, companyParam);
  const location =
    locationParam && findBySlug(slugs.locations, slugify(locationParam));

  const unknown: string[] = [];
  if (companyParam && !company) unknown.push(companyParam);
  if (locationParam && !location) unknown.push(locationParam);

  return {
    search: {
      title: params.get("q")?.trim() ?? "",
      company: company || "",
      location: location || "",
      newOnly: params.get("new") === "1",
    },
    unknown,
  };
};

/**
 * Writes a search into the query string and leaves other parameters alone. A
 * new search always starts on its first page.
 */
export const writeSearch = (
  query: string,
  search: JobSearch,
  slugs: SearchSlugs,
): string => {
  const params = new URLSearchParams(query);
  params.delete("page");
  const values = {
    q: search.title.trim(),
    company: slugs.companies.get(search.company) ?? "",
    location: slugs.locations.get(search.location) ?? "",
    new: search.newOnly ? "1" : "",
  };

  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }

  const next = params.toString();
  return next ? `?${next}` : "";
};

const PAGE_PATH = /^\/page\/(\d+)$/;

/** Every job has a page of its own, /page/2. A search adds page=2 instead. */
export const pageUrl = (query: string, isSearch: boolean, page: number) => {
  const params = new URLSearchParams(query);
  params.delete("page");
  if (isSearch && page > 1) params.set("page", String(page));
  const path = !isSearch && page > 1 ? `/page/${page}` : "/";
  const next = params.toString();
  return next ? `${path}?${next}` : path;
};

export const readPage = (path: string, query: string): number => {
  const value =
    path.match(PAGE_PATH)?.[1] ?? new URLSearchParams(query).get("page");
  const page = Number(value);
  return Number.isInteger(page) && page > 1 ? page : 1;
};
