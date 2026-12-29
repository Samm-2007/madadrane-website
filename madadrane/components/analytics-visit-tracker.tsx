"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const EXCLUDED_PREFIXES = ["/admin-panel", "/api", "/_next"];
const EXCLUDED_EXACT = ["/favicon.ico", "/robots.txt", "/sitemap.xml"];

function shouldTrackPath(pathname: string): boolean {
  if (EXCLUDED_EXACT.includes(pathname)) {
    return false;
  }
  return !EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default function AnalyticsVisitTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const lastSentPathRef = useRef("");

  useEffect(() => {
    if (!pathname || !shouldTrackPath(pathname)) {
      return;
    }

    const path = queryString ? `${pathname}?${queryString}` : pathname;

    if (lastSentPathRef.current === path) {
      return;
    }
    lastSentPathRef.current = path;

    const body = JSON.stringify({ path });

    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const payload = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/visit", payload);
      return;
    }

    void fetch("/api/analytics/visit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
      keepalive: true,
    });
  }, [pathname, queryString]);

  return null;
}
