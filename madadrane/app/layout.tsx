import type { Metadata } from "next";
import { Suspense } from "react";
import AnalyticsVisitTracker from "@/components/analytics-visit-tracker";
import { morabba } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "مادرانه | آژانس مستقل برند و خلاقیت",
    template: "%s | مادرانه",
  },
  description:
    "مادرانه، آژانس مستقل استراتژی برند، هویت بصری، کمپین خلاق و تجربه دیجیتال در جنوب ایران.",
  keywords: [
    "آژانس برندینگ",
    "طراحی هویت بصری",
    "آژانس تبلیغاتی",
    "استراتژی برند",
    "خوزستان",
    "دزفول",
  ],
  openGraph: {
    title: "مادرانه | ایده‌ها اینجا رشد می‌کنند",
    description: "آژانس مستقل برند و خلاقیت؛ از دزفول با نگاهی رو به جهان.",
    locale: "fa_IR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth">
      <body id="top" className={`${morabba.variable} antialiased font-morabba`}>
        <a className="agency-skip-link" href="#main-content">
          رفتن به محتوای اصلی
        </a>
        <Suspense fallback={null}>
          <AnalyticsVisitTracker />
        </Suspense>
        <div id="main-content">{children}</div>
      </body>
    </html>
  );
}
