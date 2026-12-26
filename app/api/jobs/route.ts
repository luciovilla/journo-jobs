import { NextResponse } from "next/server";

import { fetchRawJobs } from "@/lib/feed";

export async function GET() {
  try {
    const payload = await fetchRawJobs({ fresh: true });
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "Unable to reach jobs feed." },
      { status: 502 },
    );
  }
}
