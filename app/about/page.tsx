import type { Metadata } from "next";

import { SiteHeader } from "@/components/SiteHeader";
import { headline, pageWidth, textLink } from "@/lib/styles";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About, Newsroom Jobs",
  description: "Who built Newsroom Jobs, and why.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="/about" />
      <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
        <h1 className={headline}>About</h1>
        <div className="mt-8 max-w-2xl space-y-4 text-[1.0625rem] leading-7">
          <p>
            This site was built in response to the{" "}
            <a
              className={textLink}
              href="https://www.nytimes.com/2026/02/04/business/media/washington-post-layoffs.html"
              rel="noopener noreferrer"
              target="_blank"
            >
              recent layoffs at The Washington Post
            </a>
            , where more than 300 colleagues were let go. It happened so fast
            that I didn't even get to say goodbye to some of them.
          </p>
          <p>
            Building websites is what I do best, so I wanted to find a way to
            help and this is it: a focused jobs feed that aggregates journalism
            roles from various job boards, all in one place.
          </p>

          <p>
            Job listings are pulled from multiple sources once a day
            automatically, then aggregated and published here. Let me know if
            you would like additional sources to keep track.
          </p>

          <p>
            This site is open-source. If you're a software engineer and want to
            contribute, pull requests are welcome on{" "}
            <a
              className={textLink}
              href="https://github.com/luciovilla/journo-jobs"
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
            </a>
            .
          </p>

          <p>
            Find me over at{" "}
            <a
              className={textLink}
              href="https://luciovilla.com"
              rel="noopener noreferrer"
              target="_blank"
            >
              luciovilla.com
            </a>{" "}
            or{" "}
            <a className={textLink} href="mailto:me@luciovilla.com">
              send me a note
            </a>
            .
          </p>
        </div>
      </main>
    </>
  );
}
