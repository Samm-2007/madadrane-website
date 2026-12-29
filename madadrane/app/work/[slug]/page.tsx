import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/header";
import WorkVisual from "@/components/work-visual";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";
import {
  getNextPortfolioProject,
  getPortfolioProject,
  portfolioProjects,
} from "@/data/portfolio";

type WorkDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return portfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: WorkDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPortfolioProject(slug);

  if (!project) return {};

  return {
    title: `${project.client} — ${project.title}`,
    description: project.intro,
  };
}

export default async function WorkDetailPage({ params }: WorkDetailPageProps) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);
  if (!project) notFound();

  const nextProject = getNextPortfolioProject(project.slug);

  return (
    <main className="agency-site agency-site--inner project-detail">
      <Header />

      <div className="agency-shell project-detail__breadcrumb">
        <Link href="/work">بازگشت به کارها</Link>
        <span aria-hidden="true">←</span>
        <span>{project.client}</span>
      </div>

      <section className="project-detail__hero">
        <WorkVisual
          variant={project.visual}
          label={`تصویر اصلی پروژه‌ی ${project.title}`}
          priority
        />
      </section>

      <section className="agency-shell project-detail__intro">
        <div className="project-detail__meta">
          <span>{project.client}</span>
          <span>{project.category}</span>
          <span>{project.year}</span>
        </div>
        <div>
          <h1>{project.title}</h1>
          <p>{project.intro}</p>
        </div>
      </section>

      <section className="project-story project-story--challenge">
        <div className="agency-shell project-story__grid">
          <div className="project-story__label">
            <span>۰۱</span>
            <h2>مسئله</h2>
          </div>
          <p>{project.challenge}</p>
        </div>
      </section>

      <section className="project-idea">
        <div className="agency-shell project-idea__inner">
          <span>ایده‌ی مرکزی</span>
          <p>{project.idea}</p>
          <span className="project-idea__leaf" aria-hidden="true">
            ↙
          </span>
        </div>
      </section>

      <section className="agency-shell project-execution" aria-labelledby="execution-title">
        <div className="project-execution__visual">
          <WorkVisual variant={project.visual} />
        </div>
        <div className="project-execution__type">
          <span>MADE TO</span>
          <strong>GROW</strong>
          <small>ساخته شده برای رشد</small>
        </div>
        <div className="project-execution__copy">
          <div>
            <span>۰۲</span>
            <h2 id="execution-title">اجرا</h2>
          </div>
          <ul>
            {project.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="project-story project-story--outcome">
        <div className="agency-shell project-story__grid">
          <div className="project-story__label">
            <span>۰۳</span>
            <h2>نتیجه</h2>
          </div>
          <p>{project.outcome}</p>
        </div>
      </section>

      <section className="next-project" aria-labelledby="next-project-title">
        <Link href={`/work/${nextProject.slug}`}>
          <WorkVisual variant={nextProject.visual} />
          <span className="next-project__shade" />
          <span className="next-project__kicker">پروژه‌ی بعدی</span>
          <span className="next-project__client">{nextProject.client}</span>
          <h2 id="next-project-title">{nextProject.shortTitle}</h2>
          <span className="next-project__arrow" aria-hidden="true">
            ←
          </span>
        </Link>
      </section>

      <ContactSection />
      <Footer />
    </main>
  );
}
