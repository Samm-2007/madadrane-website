"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const clientLogos = Array.from({ length: 7 }, (_, index) => ({
  src: `/client-logos/logo-${String(index + 1).padStart(2, "0")}.webp`,
  alt: `لوگوی برند همکار ${index + 1}`,
}));

type LogoGroupProps = {
  id: "before" | "primary" | "after";
  duplicate?: boolean;
};

function LogoGroup({ id, duplicate = false }: LogoGroupProps) {
  return (
    <div
      className="client-logo-marquee__group"
      data-logo-group={id}
      role={duplicate ? undefined : "list"}
      aria-hidden={duplicate || undefined}
    >
      {clientLogos.map((logo) => (
        <div
          key={`${id}-${logo.src}`}
          className="client-logo-marquee__item"
          role={duplicate ? undefined : "listitem"}
          tabIndex={duplicate ? -1 : 0}
        >
          <Image
            src={logo.src}
            alt={duplicate ? "" : logo.alt}
            fill
            sizes="(max-width: 768px) 38vw, 15rem"
            loading={duplicate ? "lazy" : "eager"}
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}

type DragState = {
  id: number;
  pointerX: number;
  scrollLeft: number;
};

const INTERACTION_PAUSE = 2600;
const AUTOPLAY_SPEED = 26;

export default function ClientLogoMarquee() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupWidthRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const dragRef = useRef<DragState | null>(null);
  const didDragRef = useRef(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const resumeAtRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const pauseAutoplay = (delay = INTERACTION_PAUSE) => {
    resumeAtRef.current = Math.max(resumeAtRef.current, performance.now() + delay);
  };

  const keepScrollSeamless = () => {
    const viewport = viewportRef.current;
    const groupWidth = groupWidthRef.current;
    if (!viewport || !groupWidth || reducedMotionRef.current) return 0;

    let nextScrollLeft = viewport.scrollLeft;
    let shift = 0;

    while (nextScrollLeft < groupWidth) {
      nextScrollLeft += groupWidth;
      shift += groupWidth;
    }

    while (nextScrollLeft >= groupWidth * 2) {
      nextScrollLeft -= groupWidth;
      shift -= groupWidth;
    }

    if (shift) viewport.scrollLeft = nextScrollLeft;
    return shift;
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = reducedMotion.matches;
    const primaryGroup = viewport.querySelector<HTMLElement>(
      '[data-logo-group="primary"]',
    );
    if (!primaryGroup) return;

    let animationFrame = 0;
    let autoplayRemainder = 0;
    let previousTime = performance.now();

    const measure = () => {
      const previousWidth = groupWidthRef.current;
      const nextWidth = primaryGroup.getBoundingClientRect().width;
      if (!nextWidth) return;

      groupWidthRef.current = nextWidth;

      if (reducedMotion.matches) {
        if (previousWidth) viewport.scrollLeft = 0;
        return;
      }

      if (!previousWidth) {
        viewport.scrollLeft = Math.ceil(nextWidth);
        return;
      }

      const relativePosition = (viewport.scrollLeft - previousWidth) / previousWidth;
      viewport.scrollLeft = nextWidth + relativePosition * nextWidth;
      keepScrollSeamless();
    };

    const animate = (time: number) => {
      const elapsed = Math.min(time - previousTime, 50);
      previousTime = time;

      const shouldPause =
        reducedMotion.matches ||
        hoveredRef.current ||
        focusedRef.current ||
        dragRef.current !== null ||
        time < resumeAtRef.current ||
        document.hidden;

      if (!shouldPause && groupWidthRef.current) {
        autoplayRemainder += (AUTOPLAY_SPEED * elapsed) / 1000;
        const wholePixels = Math.floor(autoplayRemainder);

        if (wholePixels > 0) {
          autoplayRemainder -= wholePixels;
          viewport.scrollLeft += wholePixels;
          keepScrollSeamless();
        }
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    const resetFrameTime = () => {
      previousTime = performance.now();
    };

    const handleMotionChange = () => {
      reducedMotionRef.current = reducedMotion.matches;
      measure();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(primaryGroup);
    reducedMotion.addEventListener("change", handleMotionChange);
    document.addEventListener("visibilitychange", resetFrameTime);

    measure();
    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      reducedMotion.removeEventListener("change", handleMotionChange);
      document.removeEventListener("visibilitychange", resetFrameTime);
    };
  }, []);

  return (
    <section className="client-logo-marquee" aria-label="برندهای همراه مادرانه">
      <div
        ref={viewportRef}
        className={`client-logo-marquee__viewport ${isDragging ? "is-dragging" : ""}`}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          pauseAutoplay();
        }}
        onFocusCapture={() => {
          focusedRef.current = true;
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            focusedRef.current = false;
            pauseAutoplay();
          }
        }}
        onWheel={() => {
          pauseAutoplay();
        }}
        onTouchStart={() => {
          pauseAutoplay();
        }}
        onTouchMove={() => {
          pauseAutoplay();
        }}
        onPointerDown={(event) => {
          pauseAutoplay();
          if (
            (event.pointerType !== "mouse" && event.pointerType !== "pen") ||
            event.button !== 0
          ) {
            return;
          }

          dragRef.current = {
            id: event.pointerId,
            pointerX: event.clientX,
            scrollLeft: event.currentTarget.scrollLeft,
          };
          didDragRef.current = false;
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.id !== event.pointerId) return;

          const deltaX = event.clientX - drag.pointerX;
          if (Math.abs(deltaX) < 4 && !didDragRef.current) return;

          if (!didDragRef.current) {
            didDragRef.current = true;
            setIsDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }

          event.preventDefault();
          event.currentTarget.scrollLeft = drag.scrollLeft - deltaX;
          const seamlessShift = keepScrollSeamless();
          if (seamlessShift) drag.scrollLeft += seamlessShift;
          pauseAutoplay();
        }}
        onPointerUp={(event) => {
          const drag = dragRef.current;
          if (!drag || drag.id !== event.pointerId) return;

          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
          dragRef.current = null;
          setIsDragging(false);
          pauseAutoplay();

          window.setTimeout(() => {
            didDragRef.current = false;
          }, 0);
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          didDragRef.current = false;
          setIsDragging(false);
          pauseAutoplay();
        }}
        onClickCapture={(event) => {
          if (!didDragRef.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        onScroll={keepScrollSeamless}
      >
        <div className="client-logo-marquee__track">
          <LogoGroup id="before" duplicate />
          <LogoGroup id="primary" />
          <LogoGroup id="after" duplicate />
        </div>
      </div>
    </section>
  );
}
