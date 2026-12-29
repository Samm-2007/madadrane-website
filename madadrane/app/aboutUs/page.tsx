import type { Metadata } from "next";
import Image from "next/image";
import Header from "@/components/header";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "قصه‌ی ما",
  description:
    "قصه‌ی مادرانه؛ آژانس مستقلی که از جنوب ایران، برندها و ایده‌ها را برای رشد آماده می‌کند.",
};

const principles = [
  {
    number: "۰۱",
    title: "کنجکاوی قبل از پاسخ",
    text: "قبل از طراحی، سؤال می‌پرسیم. چون پاسخ خوب از شناخت دقیق مسئله شروع می‌شود.",
  },
  {
    number: "۰۲",
    title: "ایده قبل از اجرا",
    text: "زیبایی برای ما نتیجه‌ی یک فکر روشن است؛ نه پوششی برای پنهان کردن نبودِ فکر.",
  },
  {
    number: "۰۳",
    title: "رابطه قبل از پروژه",
    text: "با برندها شریک می‌شویم، کنارشان می‌مانیم و مسیر رشد را با هم ادامه می‌دهیم.",
  },
];

export default function AboutUs() {
  return (
    <main className="agency-site agency-site--inner">
      <Header />

      <section className="about-hero">
        <div className="agency-shell about-hero__inner">
          <div className="about-hero__copy">
            <div className="agency-eyebrow">
              <span />
              قصه‌ی مادرانه
            </div>
            <h1>
              اینجا، ایده‌ها
              <em> رشد می‌کنند.</em>
            </h1>
            <p>
              ما یک آژانس مستقل برند و خلاقیت در جنوب ایرانیم؛ نزدیک به فرهنگ
              و آدم‌ها، و رو به استانداردهای جهان.
            </p>
          </div>
          <Image
            src="/icons/bigGreenLogoEmpity.svg"
            alt="نشانه‌ی رشد مادرانه"
            width={611}
            height={589}
            className="about-hero__mark"
            priority
          />
        </div>
      </section>

      <section className="about-story">
        <div className="agency-shell about-story__grid">
          <div>
            <span>از یک اتاق کوچک تا یک تیم کامل</span>
            <h2>بذر مادرانه، حدود ده سال پیش کاشته شد.</h2>
          </div>
          <div>
            <p>
              جایی که ایده‌ها هنوز خام بودند، اما باور به رشدشان عمیق بود. از
              همان روز اول یاد گرفتیم هر برند برای بالغ‌شدن به توجه، صبر،
              خلاقیت و مراقبت نیاز دارد.
            </p>
            <p>
              امروز، تجربه‌ی سال‌ها آزمون و ساختن را با نگاهی تازه ترکیب
              می‌کنیم. فقط تبلیغ نمی‌سازیم؛ داستان برندها را پیدا می‌کنیم، به
              آن‌ها شکل می‌دهیم و کنارشان می‌مانیم تا رشدشان را ببینیم.
            </p>
          </div>
        </div>
      </section>

      <section className="about-principles" aria-labelledby="principles-title">
        <div className="agency-shell">
          <div className="agency-section-head">
            <div>
              <span>چیزی که به آن باور داریم</span>
              <h2 id="principles-title">سه اصل ساده، در تمام کارها.</h2>
            </div>
          </div>
          <div className="about-principles__grid">
            {principles.map((principle) => (
              <article key={principle.number}>
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-place">
        <div className="agency-shell about-place__inner">
          <div>
            <span>خانه‌ی ما</span>
            <h2>دزفول؛ جایی که ریشه داریم.</h2>
            <p>
              استودیوی مادرانه در مرکز خرید مادر قرار دارد؛ فضایی برای فکر،
              ساختن، تجربه‌کردن و گفت‌وگو با برندهایی که می‌خواهند متفاوت رشد
              کنند.
            </p>
          </div>
          <Image
            src="/icons/madarmallBig.svg"
            alt="تصویر ساختمان مرکز خرید مادر در دزفول"
            width={1047}
            height={519}
          />
        </div>
      </section>

      <ContactSection />
      <Footer />
    </main>
  );
}
