import type { Metadata } from "next";

import { JobsPage } from "./components/JobsPage";

// Filtered views share this address, so only the full list gets indexed.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <JobsPage />;
}
