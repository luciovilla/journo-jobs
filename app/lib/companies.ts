import { buildSlugs, findBySlug, slugify } from "./slugs";

/**
 * Short links that are already in use. Every other employer gets a slug made
 * from its full name, so "bloomberg" is Bloomberg and
 * "bloomberg-industry-group" is Bloomberg Industry Group.
 */
const SHORT_SLUGS: Record<string, string> = {
  "new-york-times": "nyt",
  banner: "banner",
  "warner-bros-discovery": "wb",
};

const withoutThe = (slug: string) => slug.replace(/^the-/, "");

const companySlug = (company: string): string => {
  const slug = slugify(company);
  return SHORT_SLUGS[withoutThe(slug)] ?? slug;
};

export const buildCompanySlugs = (companies: string[]): Map<string, string> =>
  buildSlugs(companies, companySlug);

/** Accepts current slugs and older links such as "?company=the atlantic". */
export const findCompany = (
  slugs: Map<string, string>,
  param: string,
): string | undefined => {
  const slug = slugify(param);
  return (
    findBySlug(slugs, slug) ??
    [...slugs.keys()].find(
      (company) => withoutThe(slugify(company)) === withoutThe(slug),
    )
  );
};
