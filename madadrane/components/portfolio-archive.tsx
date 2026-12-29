"use client";

import { useMemo, useState } from "react";
import {
  portfolioProjects,
  workCategories,
  type PortfolioProject,
} from "@/data/portfolio";
import WorkCard from "@/components/work-card";

type PortfolioArchiveProps = {
  initialCategory?: string;
};

export default function PortfolioArchive({ initialCategory }: PortfolioArchiveProps) {
  const safeInitialCategory = workCategories.includes(
    initialCategory as (typeof workCategories)[number],
  )
    ? initialCategory!
    : "همه";
  const [activeCategory, setActiveCategory] = useState(safeInitialCategory);

  const visibleProjects = useMemo<PortfolioProject[]>(() => {
    if (activeCategory === "همه") return portfolioProjects;
    return portfolioProjects.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  return (
    <>
      <div className="work-filter-wrap">
        <div className="agency-shell work-filter" aria-label="فیلتر پروژه‌ها">
          <div className="work-filter__scroller">
            {workCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={category === activeCategory ? "is-active" : undefined}
                aria-pressed={category === activeCategory}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <span className="work-filter__count">
            {visibleProjects.length.toLocaleString("fa-IR")} پروژه
          </span>
        </div>
      </div>

      <section id="archive" className="work-archive" aria-live="polite">
        <div className="agency-shell work-archive__grid">
          {visibleProjects.map((project, index) => (
            <WorkCard
              key={project.slug}
              project={project}
              index={portfolioProjects.indexOf(project)}
              headingLevel="h2"
              className={`work-card--archive work-card--archive-${index % 4}`}
            />
          ))}
        </div>
      </section>
    </>
  );
}
