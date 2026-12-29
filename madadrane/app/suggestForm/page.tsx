"use client";

import Header from "@/components/header";
import Footer from "@/components/footer";
import { addSubmission } from "@/lib/formStore";
import { useState } from "react";

const initialFormData = {
  name: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

export default function SuggestForm() {
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      addSubmission(formData);
      setSubmitSuccess(true);
      setFormData(initialFormData);
      window.setTimeout(() => setSubmitSuccess(false), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="agency-site agency-site--inner contact-page">
      <Header />

      <section className="contact-page__hero">
        <div className="agency-shell">
          <div className="agency-eyebrow">
            <span />
            شروع یک همکاری
          </div>
          <h1>
            بیایید درباره‌ی
            <em> ایده‌تان حرف بزنیم.</em>
          </h1>
          <p>
            چند خط درباره‌ی مسئله، رؤیا یا پروژه‌ی شما برای شروع کافی‌ست. ما
            برای ادامه‌ی گفت‌وگو با شما تماس می‌گیریم.
          </p>
        </div>
      </section>

      <section className="agency-shell contact-page__body">
        <aside>
          <span>راه‌های تماس</span>
          <a href="tel:+98614259648" dir="ltr">
            +98 61 4259 648
          </a>
          <p>دزفول، مرکز خرید مادر، طبقه‌ی پنجم</p>
          <div>
            <span>ساعت گفت‌وگو</span>
            <p>شنبه تا چهارشنبه، ۹ تا ۱۷</p>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="contact-form">
          <div className="contact-form__row">
            <label>
              <span>نام و نام خانوادگی *</span>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </label>
            <label>
              <span>شماره تماس *</span>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="tel"
                inputMode="tel"
                required
              />
            </label>
          </div>

          <div className="contact-form__row">
            <label>
              <span>ایمیل</span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                dir="ltr"
              />
            </label>
            <label>
              <span>موضوع پروژه *</span>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label>
            <span>کمی درباره‌ی پروژه بگویید *</span>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={6}
              required
            />
          </label>

          <div className="contact-form__submit">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "در حال ثبت..." : "ثبت درخواست"}
              <span aria-hidden="true">↗</span>
            </button>
            <p aria-live="polite">
              {submitSuccess ? "درخواست شما با موفقیت ثبت شد." : ""}
            </p>
          </div>
        </form>
      </section>

      <Footer />
    </main>
  );
}
