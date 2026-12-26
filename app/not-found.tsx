import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "./components/SiteHeader";
import { headline, pageWidth, primaryButton } from "./lib/styles";

export const metadata: Metadata = { title: "Page not found, Newsroom Jobs" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className={`${pageWidth} pt-10 pb-20 md:pt-16`} id="main">
        <h1 className={headline}>There is no page here</h1>
        <p className="mt-4">
          The list may have become shorter since this link was made.
        </p>
        <Link className={`${primaryButton} mt-7`} href="/">
          See all jobs
        </Link>
      </main>
    </>
  );
}
