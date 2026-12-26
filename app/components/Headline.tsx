import type { JobSearch } from "@/lib/search";

/** Places that read better before the noun, as in "17 remote jobs" */
const ADJECTIVES: Record<string, string> = {
  Hybrid: "hybrid",
  Remote: "remote",
};

const PLACES: Record<string, string> = {
  "Not given": "no stated place",
  "Several, not named": "several places",
};

type HeadlineProps = {
  count: number;
  search: JobSearch;
};

/** Writes the search as a headline: "21 reporter jobs at Axios". */
export const Headline = ({ count, search }: HeadlineProps) => {
  const { title, company, location, newOnly } = search;
  const words = title.trim();
  const adjective = ADJECTIVES[location];

  return (
    <>
      {count === 0 ? "No" : count.toLocaleString("en-US")}{" "}
      {adjective && (
        <>
          <mark>{adjective}</mark>{" "}
        </>
      )}
      {words ? <mark>{words}</mark> : "newsroom"} {count === 1 ? "job" : "jobs"}
      {company && (
        <>
          {" "}
          at <mark>{company}</mark>
        </>
      )}
      {location && !adjective && (
        <>
          {" "}
          in <mark>{PLACES[location] ?? location}</mark>
        </>
      )}
      {newOnly && (
        <>
          {" "}
          added in the <mark>past 7 days</mark>
        </>
      )}
    </>
  );
};
