export const pageWidth = "mx-auto w-full max-w-5xl px-4 sm:px-6";

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[3px] border px-4 text-base font-semibold disabled:cursor-default disabled:opacity-60";

export const primaryButton = `${button} border-(--ink) bg-(--ink) text-white hover:bg-(--muted)`;
export const secondaryButton = `${button} border-(--control) bg-white text-(--ink) hover:border-(--ink)`;

export const textLink =
  "font-medium text-(--ink) underline underline-offset-3 hover:decoration-2";

export const navLink =
  "py-2 underline-offset-6 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2";

/** An icon at the end of a row */
export const rowButton = "size-11 cursor-pointer place-items-center";

/** With a mouse, the icon waits for the pointer. */
export const quietRowButton = `${rowButton} text-(--control) hover:text-(--ink) focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:pointer-coarse:opacity-100`;

export const headline =
  "text-[2rem] leading-[1.15] font-semibold tracking-[-0.03em] text-balance wrap-anywhere md:text-[3.25rem] md:leading-[1.1]";
