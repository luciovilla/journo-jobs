import type { Metadata } from "next";

import { SiteHeader } from "@/components/SiteHeader";
import { JOB_BOARDS } from "@/lib/job-boards";
import { headline, pageWidth } from "@/lib/styles";

export const metadata: Metadata = {
  alternates: { canonical: "/job-boards" },
  title: "Job boards, Newsroom Jobs",
  description: "Journalism job boards worth bookmarking.",
};

export default function JobBoardsPage() {
  return (
    <>
      <SiteHeader current="/job-boards" />
      <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
        <h1 className={headline}>Job boards</h1>
        <p className="mt-3 text-(--muted) md:mt-4">
          {JOB_BOARDS.length} journalism job boards worth bookmarking.
        </p>
        <ul className="mt-8 gap-x-10 border-t border-(--line) pt-6 sm:columns-2 md:mt-12 lg:columns-3">
          {JOB_BOARDS.map(({ name, url }) => (
            <li className="break-inside-avoid" key={name}>
              <a
                className="group block py-2.5 text-lg leading-6 font-medium"
                href={url}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="marker">{name}</span>
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
