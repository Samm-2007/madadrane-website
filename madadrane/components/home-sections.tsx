import Image from "next/image";
import Link from "next/link";
import { portfolioProjects } from "@/data/portfolio";
import FeaturedWorkFeed from "@/components/featured-work-feed";

type ServiceIconName =
  | "advertising"
  | "campaign"
  | "broadcast"
  | "event"
  | "social"
  | "branding";

const services: { title: string; icon: ServiceIconName }[] = [
  { title: "Advertising", icon: "advertising" },
  { title: "360 Campaign", icon: "campaign" },
  { title: "Tv and Radio", icon: "broadcast" },
  { title: "Event", icon: "event" },
  { title: "Social Media", icon: "social" },
  { title: "Branding", icon: "branding" },
];

function ServiceIcon({ name }: { name: ServiceIconName }) {
  const sharedProps = {
    className: "simple-service__icon",
    viewBox: "0 0 120 96",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "advertising") {
    return (
      <svg {...sharedProps}>
        <rect x="18" y="39" width="9" height="16" rx="4.5" />
        <rect x="25" y="34" width="26" height="26" rx="9" />
        <path d="M51 37 82 18c5-3 9-1 9 5v48c0 6-4 8-9 5L51 57Z" />
        <path d="M32 60v16c0 6 4 9 9 9s8-3 8-8V60" />
        <path d="M100 34c4 4 6 8 6 13s-2 10-6 14" />
        <path d="M106 27c6 6 9 13 9 20s-3 15-9 21" />
      </svg>
    );
  }

  if (name === "campaign") {
    return (
      <svg {...sharedProps}>
        <path d="M16 47c0-16 19-29 44-29 11 0 21 3 29 7" />
        <path d="m83 18 10 9-12 5" />
        <path d="M104 48c0 17-19 30-44 30-12 0-23-3-31-8" />
        <path d="m36 76-11-8 11-7" />
        <text
          x="60"
          y="61"
          fill="currentColor"
          stroke="none"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="42"
          fontWeight="300"
          letterSpacing="-3"
        >
          360
        </text>
      </svg>
    );
  }

  if (name === "broadcast") {
    return (
      <svg {...sharedProps}>
        <path d="m60 25-18-18M60 25 78 7" />
        <circle cx="40" cy="6" r="2" />
        <circle cx="80" cy="6" r="2" />
        <rect x="24" y="25" width="72" height="52" rx="8" />
        <rect x="24" y="80" width="72" height="8" rx="4" />
      </svg>
    );
  }

  if (name === "event") {
    return (
      <svg {...sharedProps}>
        <path d="M53 43 25 27c-5-3-9 0-9 6v31c0 6 4 9 9 6l28-16Z" />
        <rect x="51" y="42" width="18" height="14" rx="6" />
        <path d="m68 43 27-16c5-3 9 0 9 6v31c0 6-4 9-9 6L68 54Z" />
      </svg>
    );
  }

  if (name === "social") {
    return (
      <svg {...sharedProps}>
        <rect x="33" y="11" width="52" height="74" rx="9" />
        <circle cx="59" cy="73" r="5" />
        <path d="M65 27h29c6 0 10 4 10 10v16c0 6-4 10-10 10H75c-6 0-10-4-10-10Z" />
        <path d="m75 63-8 8v-12" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path d="M25 30h59c10 0 18 8 18 18v23c0 10-8 18-18 18H48c-13 0-23-10-23-23V45L14 34c-2-2 0-4 3-4Z" />
      <path d="M48 47c22 0 34 11 38 31-22 0-35-11-38-31Z" />
      <path d="M73 61c7 5 11 11 15 20" />
    </svg>
  );
}

const serviceLines = [
  "شناخت مسئله، بازار و آدم‌ها",
  "پیدا کردن یک جایگاه روشن",
  "ساختن ایده‌ای که مالِ برند باشد",
  "طراحی یک سیستم برای تمام نقاط تماس",
];

export default function HomeSections() {
  const featuredProjects = portfolioProjects.filter((project) => project.featured);

  return (
    <>
      <section
        id="services"
        className="simple-services"
        aria-labelledby="services-title"
        dir="ltr"
      >
        <div className="agency-shell simple-services__inner">
          <h2 id="services-title">Services</h2>

          <ul className="simple-services__grid">
            {services.map((service) => (
              <li key={service.title} className="simple-service">
                <ServiceIcon name={service.icon} />
                <h3>{service.title}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FeaturedWorkFeed projects={featuredProjects} />

      <section className="agency-process" aria-labelledby="process-title">
        <div className="agency-shell agency-process__grid">
          <div className="agency-process__sticky">
            <span>روش مادرانه</span>
            <h2 id="process-title">هر برند، مسیر رشد خودش را دارد.</h2>
            <p>
              نسخه‌ی آماده نداریم. سؤال درست می‌پرسیم، با شما فکر می‌کنیم و
              سیستمی می‌سازیم که بعد از تحویل هم به رشد ادامه بدهد.
            </p>
            <Link href="/aboutUs" className="agency-pill-link">
              بیشتر درباره‌ی ما
              <span aria-hidden="true">←</span>
            </Link>
          </div>

          <ol className="agency-process__list">
            {serviceLines.map((line, index) => (
              <li key={line}>
                <span dir="ltr">0{index + 1}</span>
                <p>{line}</p>
                <Image src="/icons/minimalLogo.svg" alt="" width={26} height={24} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="agency-belief">
        <div className="agency-shell agency-belief__inner">
          <Image
            src="/icons/bigGreenLogoEmpity.svg"
            alt=""
            width={611}
            height={589}
            className="agency-belief__mark"
          />
          <p>از دزفول، با نگاهی رو به جهان.</p>
          <h2>
            ریشه‌های محلی،
            <br />
            استانداردهای جهانی.
          </h2>
          <Link href="/suggestForm">
            بیایید با هم چیزی ماندگار بسازیم
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
