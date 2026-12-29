import { NextRequest, NextResponse } from "next/server";
import { recordVisit, type VisitDevice } from "@/lib/visit-analytics-store";

type VisitBody = {
  path?: string;
};

const EXCLUDED_PREFIXES = ["/admin-panel", "/api", "/_next"];
const EXCLUDED_EXACT = ["/favicon.ico", "/robots.txt", "/sitemap.xml"];

function normalizePath(input?: string): string {
  if (!input) {
    return "/";
  }

  try {
    const parsed = new URL(input, "http://madar.local");
    const combined = `${parsed.pathname}${parsed.search}`;
    return combined || "/";
  } catch {
    const trimmed = input.trim();
    if (!trimmed) {
      return "/";
    }
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  }
}

function shouldTrackPath(pathname: string): boolean {
  if (EXCLUDED_EXACT.includes(pathname)) {
    return false;
  }

  return !EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function detectDevice(userAgent: string): VisitDevice {
  const mobilePattern =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;
  return mobilePattern.test(userAgent) ? "mobile" : "desktop";
}

function getPathFromReferer(request: NextRequest): string {
  const referer = request.headers.get("referer");
  if (!referer) {
    return "/";
  }
  return normalizePath(referer);
}

export async function POST(request: NextRequest) {
  let bodyPath = "";
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      const body = (await request.json()) as VisitBody;
      bodyPath = body.path ?? "";
    } catch {
      bodyPath = "";
    }
  }

  const fullPath = normalizePath(bodyPath || getPathFromReferer(request));
  const pathname = fullPath.split("?")[0] || "/";

  if (!shouldTrackPath(pathname)) {
    return NextResponse.json({ success: true, skipped: true });
  }

  const device = detectDevice(request.headers.get("user-agent") ?? "");
  await recordVisit({
    device,
    path: fullPath,
  });

  return NextResponse.json({ success: true });
}
