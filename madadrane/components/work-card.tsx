import Link from "next/link";
import type { PortfolioProject } from "@/data/portfolio";
import WorkVisual from "@/components/work-visual";

type WorkCardProps = {
  project: PortfolioProject;
  index?: number;
  className?: string;
  headingLevel?: "h2" | "h3";
};

export default function WorkCard({
  project,
  index,
  className = "",
  headingLevel = "h3",
}: WorkCardProps) {
  const Heading = headingLevel;

  return (
    <Link href={`/work/${project.slug}`} className={`work-card ${className}`}>
      <div className="work-card__media">
        <WorkVisual
          variant={project.visual}
          label={`تصویر پروژه‌ی ${project.title} برای ${project.client}`}
        />
        <span className="work-card__open" aria-hidden="true">
          ↗
        </span>
      </div>
      <div className="work-card__info">
        <div>
          <span className="work-card__client">{project.client}</span>
          <Heading>{project.shortTitle}</Heading>
        </div>
        <div className="work-card__meta">
          <span>{project.category}</span>
          <span>{project.year}</span>
          {typeof index === "number" ? (
            <span dir="ltr">{String(index + 1).padStart(2, "0")}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
