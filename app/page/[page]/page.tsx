import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JobsPage } from "@/components/JobsPage";
import { fetchRawJobs } from "@/lib/feed";
import { PAGE_SIZE, parseJobs } from "@/lib/jobs";

type Props = { params: Promise<{ page: string }> };

const readPageNumber = async (params: Props["params"]) => {
  const { page } = await params;
  // Page 1 is the home page.
  if (!/^[1-9]\d{0,3}$/.test(page) || page === "1") notFound();
  return Number(page);
};

export const generateStaticParams = async () => {
  try {
    const { jobs } = parseJobs(await fetchRawJobs());
    const count = Math.ceil(jobs.length / PAGE_SIZE);
    return Array.from({ length: Math.max(0, count - 1) }, (_, i) => ({
      page: String(i + 2),
    }));
  } catch {
    // Pages are built on the first visit instead.
    return [];
  }
};

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const page = await readPageNumber(params);
  return {
    title: `Newsroom Jobs, page ${page}`,
    alternates: { canonical: `/page/${page}` },
  };
};

export default async function Page({ params }: Props) {
  return <JobsPage page={await readPageNumber(params)} />;
}
