import { NextRequest, NextResponse } from "next/server";
import { hasAdminSessionInRequest } from "@/lib/admin-auth";
import { getVisitStats } from "@/lib/visit-analytics-store";

type TimeRange = "7d" | "30d" | "90d";

const RANGE_DAY_MAP: Record<TimeRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

function normalizeRange(input: string | null): TimeRange {
  if (input === "7d" || input === "30d" || input === "90d") {
    return input;
  }
  return "90d";
}

export async function GET(request: NextRequest) {
  if (!hasAdminSessionInRequest(request)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const range = normalizeRange(request.nextUrl.searchParams.get("range"));
  const rangeDays = RANGE_DAY_MAP[range];
  const stats = await getVisitStats(rangeDays);

  return NextResponse.json({
    success: true,
    range,
    rangeDays: stats.rangeDays,
    data: stats.data,
    summary: stats.summary,
    topPaths: stats.topPaths,
    updatedAt: stats.updatedAt,
  });
}
