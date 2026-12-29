"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { portfolioProjects } from "@/data/portfolio";
import WorkVisual from "@/components/work-visual";

const slides = [
  {
    project: portfolioProjects[0]!,
    boldSlogan: "یک جهان",
    thinSlogan: "درون یک قاب",
  },
  {
    project: portfolioProjects[1]!,
    boldSlogan: "از ریشه",
    thinSlogan: "تا روایت",
  },
  {
    project: portfolioProjects[2]!,
    boldSlogan: "روی یک فرکانس",
    thinSlogan: "تازه",
  },
] as const;

export default function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const didDrag = useRef(false);
  const wheelLockUntil = useRef(0);

  const goTo = (index: number) => {
    setActiveIndex((index + slides.length) % slides.length);
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((current) => (current + 1) % slides.length);
      }
    }, 7000);

    return () => window.clearInterval(timer);
  }, [activeIndex]);

  return (
    <section
      className="home-hero"
      aria-roledescription="اسلایدر"
      aria-label="پروژه‌های منتخب مادرانه"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        if ((event.target as HTMLElement).closest(".home-hero__leaf-nav")) return;

        pointerStart.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
        didDrag.current = false;
      }}
      onPointerMove={(event) => {
        const start = pointerStart.current;
        if (!start || start.id !== event.pointerId) return;

        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;
        if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
          didDrag.current = true;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
        }
      }}
      onPointerUp={(event) => {
        const start = pointerStart.current;
        if (!start || start.id !== event.pointerId) return;

        const deltaX = event.clientX - start.x;
        const deltaY = event.clientY - start.y;
        const isHorizontalSwipe =
          Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        pointerStart.current = null;

        if (isHorizontalSwipe) {
          goTo(activeIndex + (deltaX > 0 ? 1 : -1));
        }

        window.setTimeout(() => {
          didDrag.current = false;
        }, 0);
      }}
      onPointerCancel={() => {
        pointerStart.current = null;
        didDrag.current = false;
      }}
      onWheel={(event) => {
        if (Math.abs(event.deltaX) < 24 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
          return;
        }

        event.preventDefault();
        const now = performance.now();
        if (now < wheelLockUntil.current) return;
        wheelLockUntil.current = now + 550;
        goTo(activeIndex + (event.deltaX < 0 ? 1 : -1));
      }}
      onClickCapture={(event) => {
        if (!didDrag.current) return;
        event.preventDefault();
        event.stopPropagation();
        didDrag.current = false;
      }}
      onDragStart={(event) => {
        event.preventDefault();
      }}
    >
      <div className="home-hero__slides">
        {slides.map(({ project, boldSlogan, thinSlogan }, index) => (
          <article
            key={project.slug}
            className={`home-hero__slide home-hero__slide--${project.visual} ${
              index === activeIndex ? "is-active" : ""
            }`}
            aria-hidden={index !== activeIndex}
          >
            <Link
              href={`/work/${project.slug}`}
              className="home-hero__project-link"
              tabIndex={index === activeIndex ? 0 : -1}
              aria-label={`مشاهده پروژه‌ی ${project.title}`}
            >
              <WorkVisual
                variant={project.visual}
                priority={index === 0}
                className="home-hero__visual"
              />
              <div className="home-hero__shade" />

              <div className="agency-shell home-hero__content">
                <h2 className="hero-slogan" aria-label={project.title}>
                  <span className="hero-slogan__bold" aria-hidden="true">
                    {boldSlogan}
                  </span>
                  <span className="hero-slogan__thin" aria-hidden="true">
                    {thinSlogan}
                  </span>
                </h2>
                <p>{project.intro}</p>
              </div>
            </Link>
          </article>
        ))}
      </div>

      <div
        className={`home-hero__leaf-nav ${
          slides[activeIndex].project.visual === "growth" ? "is-on-green" : ""
        }`}
        role="group"
        aria-label="انتخاب اسلاید"
      >
        {slides.map(({ project }, index) => (
          <button
            key={project.slug}
            type="button"
            className={index === activeIndex ? "is-active" : undefined}
            onClick={() => goTo(index)}
            aria-label={`نمایش اسلاید ${index + 1}: ${project.title}`}
            aria-pressed={index === activeIndex}
          />
        ))}
      </div>
    </section>
  );
}
