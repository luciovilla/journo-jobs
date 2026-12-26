import type { MouseEvent } from "react";

type PaginationProps = {
  page: number;
  pageCount: number;
  pageHref: (page: number) => string;
  onPage: (page: number) => void;
};

/** The first and last page, and the pages around this one. 0 marks a gap. */
const pagesToShow = (page: number, pageCount: number) => {
  const near = [1, page - 1, page, page + 1, pageCount].filter(
    (n, i, all) => n >= 1 && n <= pageCount && all.indexOf(n) === i,
  );
  return near.flatMap((n, i) => {
    const skipped = n - (near[i - 1] ?? 0) - 1;
    if (skipped === 1) return [n - 1, n];
    return skipped > 1 ? [0, n] : [n];
  });
};

const box =
  "inline-flex min-h-11 min-w-10 items-center justify-center rounded-[2px] px-2 text-[0.9375rem] font-semibold sm:min-h-9 sm:min-w-9";

const step =
  "inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-semibold text-(--ink) underline underline-offset-4 hover:decoration-2 sm:min-h-9";

export const Pagination = ({
  page,
  pageCount,
  pageHref,
  onPage,
}: PaginationProps) => {
  if (pageCount < 2) return null;

  const handleClick = (event: MouseEvent, target: number) => {
    // The jobs are already here, so only a new tab needs a real page load.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onPage(target);
  };

  return (
    <nav
      aria-label="Pages of jobs"
      className="flex flex-wrap items-center gap-1 border-t border-(--line) pt-7 md:pl-44"
    >
      {pagesToShow(page, pageCount).map((n, i) =>
        n === 0 ? (
          <span aria-hidden="true" className="px-1" key={`gap-${i > 2}`}>
            …
          </span>
        ) : (
          <a
            aria-current={n === page ? "page" : undefined}
            className={`${box} ${n === page ? "bg-(--ink) text-white" : "text-(--ink) hover:bg-(--panel)"}`}
            href={pageHref(n)}
            key={n}
            onClick={(event) => handleClick(event, n)}
          >
            <span className="sr-only">Page </span>
            {n}
          </a>
        ),
      )}
      {page > 1 && (
        <a
          className={step}
          href={pageHref(page - 1)}
          onClick={(event) => handleClick(event, page - 1)}
          rel="prev"
        >
          Previous page
        </a>
      )}
      {page < pageCount && (
        <a
          className={step}
          href={pageHref(page + 1)}
          onClick={(event) => handleClick(event, page + 1)}
          rel="next"
        >
          Next page
        </a>
      )}
    </nav>
  );
};
