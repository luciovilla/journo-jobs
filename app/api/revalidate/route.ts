import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { JOBS_TAG, fetchRawJobs } from "@/lib/feed";
import { parseJobs } from "@/lib/jobs";

export async function GET(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!secret || token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check the feed first. If it is down or empty, visitors keep the last good
  // page instead of getting an error page.
  try {
    if (parseJobs(await fetchRawJobs({ fresh: true })).jobs.length === 0) {
      throw new Error("Jobs feed returned no jobs");
    }
  } catch (error) {
    console.error("Kept the cached page", error);
    return NextResponse.json(
      { revalidated: false, error: "Jobs feed failed or was empty." },
      { status: 502 },
    );
  }

  revalidateTag(JOBS_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
