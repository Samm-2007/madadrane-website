"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function PageLoader() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const hideTimeoutRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);

  useEffect(() => {
    let didCancel = false;
    let kickoffRef: number | null = null;

    const animateProgress = (now: number) => {
      if (didCancel) return;
      if (!startTimeRef.current) {
        startTimeRef.current = now;
      }
      const start = startTimeRef.current;
      const elapsed = now - start;
      const eased = 90 * (1 - Math.exp(-elapsed / 360));
      setProgress(Math.min(90, eased));
      rafRef.current = window.requestAnimationFrame(animateProgress);
    };

    const finishLoading = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      document.documentElement.classList.remove("is-page-loading");
      setProgress(100);
      hideTimeoutRef.current = window.setTimeout(() => {
        setIsVisible(false);
      }, 240);
    };

    kickoffRef = window.requestAnimationFrame(() => {
      if (didCancel) return;
      document.documentElement.classList.add("is-page-loading");
      setIsVisible(true);
      setProgress(0);
      startTimeRef.current = 0;
      rafRef.current = window.requestAnimationFrame(animateProgress);

      // For the first full load, wait for window load; for route changes, complete quickly.
      if (document.readyState === "complete") {
        hideTimeoutRef.current = window.setTimeout(finishLoading, 280);
      } else {
        window.addEventListener("load", finishLoading, { once: true });
      }
    });

    const fallback = window.setTimeout(finishLoading, 2200);

    return () => {
      didCancel = true;
      if (kickoffRef !== null) {
        window.cancelAnimationFrame(kickoffRef);
      }
      document.documentElement.classList.remove("is-page-loading");
      window.removeEventListener("load", finishLoading);
      window.clearTimeout(fallback);
      if (hideTimeoutRef.current !== null) {
        window.clearTimeout(hideTimeoutRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [pathname]);

  return (
    <div className="pointer-events-none h-[2px] w-full bg-transparent">
      <span
        className={`block h-full bg-[#00A98F] transition-[width,opacity] duration-150 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
