export const pageWidth = "mx-auto w-full max-w-5xl px-4 sm:px-6";

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[3px] border px-4 text-base font-semibold disabled:cursor-default disabled:opacity-60";

export const primaryButton = `${button} border-(--ink) bg-(--ink) text-white hover:bg-(--muted)`;
export const secondaryButton = `${button} border-(--control) bg-white text-(--ink) hover:border-(--ink)`;

export const textLink =
  "font-medium text-(--ink) underline underline-offset-3 hover:decoration-2";

export const headline =
  "text-[2rem] leading-[1.15] font-semibold tracking-[-0.03em] text-balance wrap-anywhere md:text-[3.25rem] md:leading-[1.1]";
