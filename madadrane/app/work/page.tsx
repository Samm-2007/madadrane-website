import type { Metadata } from "next";
import Header from "@/components/header";
import PortfolioArchive from "@/components/portfolio-archive";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "کارها",
  description:
    "منتخبی از پروژه‌های استراتژی برند، هویت بصری، کمپین خلاق و تجربه دیجیتال مادرانه.",
};

type WorkPageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function WorkPage({ searchParams }: WorkPageProps) {
  const { category } = await searchParams;

  return (
    <main className="agency-site agency-site--inner">
      <Header />
      <section className="work-intro">
        <div className="agency-shell work-intro__inner">
          <div className="agency-eyebrow">
            <span />
            آرشیو منتخب مادرانه
          </div>
          <h1>کارها</h1>
          <p>
            هر پروژه یک مسئله‌ی واقعی‌ست؛ و هر پاسخ، باید دقیقاً به اندازه‌ی
            همان مسئله یگانه باشد.
          </p>
          <span className="work-intro__mark" aria-hidden="true">
            ↙
          </span>
        </div>
      </section>
      <PortfolioArchive initialCategory={category} />
      <ContactSection />
      <Footer />
    </main>
  );
}
