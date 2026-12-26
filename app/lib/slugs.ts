export const slugify = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "other";

/**
 * Gives every name its own slug. If two names reduce to the same slug, the
 * later one alphabetically gets a number, so no two names ever share a link.
 */
export const buildSlugs = (
  names: string[],
  toSlug: (name: string) => string = slugify,
): Map<string, string> => {
  const slugs = new Map<string, string>();
  const taken = new Set<string>();

  for (const name of [...new Set(names)].sort()) {
    const base = toSlug(name);
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    slugs.set(name, slug);
  }

  return slugs;
};

export const findBySlug = (
  slugs: Map<string, string>,
  slug: string,
): string | undefined =>
  [...slugs].find(([, candidate]) => candidate === slug)?.[0];
