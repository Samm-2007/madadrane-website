import Link from "next/link";

export default function ContactSection() {
  return (
    <section id="contact" className="agency-contact" aria-labelledby="contact-title">
      <div className="agency-shell agency-contact__inner">
        <div className="agency-contact__kicker">
          <span />
          شروع یک گفت‌وگوی خوب
        </div>

        <h2 id="contact-title">
          یک ایده در ذهن دارید؟
          <br />
          <em>بگذارید رشدش بدهیم.</em>
        </h2>

        <div className="agency-contact__bottom">
          <div className="agency-contact__details">
            <a href="tel:+98614259648" dir="ltr">
              +98 61 4259 648
            </a>
            <p>دزفول، مرکز خرید مادر، طبقه‌ی پنجم</p>
          </div>

          <Link href="/suggestForm" className="agency-contact__button">
            <span>تعریف پروژه</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
