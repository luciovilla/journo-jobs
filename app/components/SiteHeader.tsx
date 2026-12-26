import Link from "next/link";

import { navLink, pageWidth } from "@/lib/styles";
import { SavedLink } from "./SavedLink";

const LINKS = [
  { href: "/job-boards", label: "Job boards" },
  { href: "/about", label: "About" },
];

/** `current` is the route this page belongs to. */
export const SiteHeader = ({ current }: { current?: string }) => (
  <header
    className={`${pageWidth} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-5 sm:pt-7`}
  >
    <Link
      aria-current={current === "/" ? "page" : undefined}
      className="py-1.5 text-lg font-bold tracking-tight"
      href="/"
    >
      Newsroom <span className="bg-(--mark) px-1 py-px">Jobs</span>
    </Link>
    <nav
      aria-label="Main"
      className="flex gap-2.5 text-sm min-[375px]:gap-3 min-[375px]:text-[0.9375rem] min-[390px]:gap-4 sm:gap-7"
    >
      <SavedLink isCurrent={current === "/saved"} />
      {LINKS.map(({ href, label }) => (
        <Link
          aria-current={href === current ? "page" : undefined}
          className={navLink}
          href={href}
          key={href}
        >
          {label}
        </Link>
      ))}
    </nav>
  </header>
);
