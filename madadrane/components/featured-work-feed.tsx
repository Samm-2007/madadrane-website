"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { PortfolioProject } from "@/data/portfolio";
import WorkVisual from "@/components/work-visual";

type FeaturedWorkFeedProps = {
  projects: PortfolioProject[];
};

export default function FeaturedWorkFeed({ projects }: FeaturedWorkFeedProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (
      !section ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const cards = section.querySelectorAll<HTMLElement>(".featured-work-feed__card");
    section.classList.add("is-motion-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="featured-work featured-work-feed"
      aria-label="منتخب کارها"
    >
      <div className="agency-shell featured-work-feed__list">
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            className="featured-work-feed__card"
          >
            <div className="featured-work-feed__media">
              <WorkVisual
                variant={project.visual}
                label={`تصویر پروژه‌ی ${project.title} برای ${project.client}`}
              />
            </div>
            <div className="featured-work-feed__copy">
              <h2>{project.client}</h2>
              <p>{project.title}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
