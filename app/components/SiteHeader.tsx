import Link from "next/link";

import { pageWidth } from "@/lib/styles";

const LINKS = [
  { href: "/job-boards", label: "Job boards" },
  { href: "/about", label: "About" },
];

/** `current` is the route this page belongs to. */
export const SiteHeader = ({ current }: { current?: string }) => (
  <header
    className={`${pageWidth} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-5 sm:pt-7`}
  >
    <Link
      aria-current={current === "/" ? "page" : undefined}
      className="py-1.5 text-lg font-bold tracking-tight"
      href="/"
    >
      Newsroom <span className="bg-(--mark) px-1 py-px">Jobs</span>
    </Link>
    <nav aria-label="Main" className="flex gap-5 text-[0.9375rem] sm:gap-7">
      {LINKS.map(({ href, label }) => (
        <Link
          aria-current={href === current ? "page" : undefined}
          className="py-2 underline-offset-6 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2"
          href={href}
          key={href}
        >
          {label}
        </Link>
      ))}
    </nav>
  </header>
);
