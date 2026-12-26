const UNNAMED = /^(\d+|multiple) locations$/i;

const clean = (place: string) =>
  place
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/D\.C\./g, "DC")
    .replace(/District of Columbia/i, "DC")
    .replace(/Washington DC/g, "Washington, DC")
    .replace(/Maryland/g, "MD")
    .replace(/New York City/g, "New York")
    .replace(/New York, New York/g, "New York, NY")
    .replace(/^US NY NYC$/, "New York, NY")
    .replace(/,\s*(United States|USA)$/i, "")
    .replace(/,\s*/g, ", ")
    .replace(/^New York$/, "New York, NY")
    .trim();

const remoteRegion = (location: string, title: string, company: string) => {
  // Some feeds repeat the job title here. Only its last part is a place.
  const source =
    location === title ? (location.split(" - ").at(-1) ?? "") : location;
  const region = clean(
    source.replace(/[(\s-]*\bremote\b[)\s,-]*/i, " ").trim(),
  );
  if (/^(US|USA|United States)$/i.test(region)) return "US";
  return region === company ? "" : region;
};

/** The place as the employer states it, in as few words as possible. */
export const formatPlace = (
  location: string,
  title: string,
  company: string,
): string => {
  const unnamed = location.match(UNNAMED);
  if (unnamed) {
    const count = /\d/.test(unnamed[1]) ? unnamed[1] : "Several";
    return `${count} places`;
  }
  if (/\bremote\b/i.test(location)) {
    const region = remoteRegion(location, title, company);
    return region ? `Remote, ${region}` : "Remote";
  }
  if (/^tbd$/i.test(location)) return "Place not given";
  return clean(location) || "Place not given";
};

export const isUnnamedPlace = (location: string) => UNNAMED.test(location);
