"use client";

import { useState } from "react";
import AdminMediaManager from "./admin-media-manager";
import AdminContactMessages from "./admin-contact-messages";
import AdminVisitAnalytics from "./admin-visit-analytics";
import AdminHeroSliderManager from "./admin-hero-slider-manager";

type SectionKey =
  | "children-management"
  | "hero-slider-management"
  | "madaraneh-messages"
  | "madaraneh-visits";

const sectionItems: Array<{ key: SectionKey; label: string }> = [
  { key: "children-management", label: "مدیریت بچه‌های مادرانه" },
  { key: "hero-slider-management", label: "مدیریت اسلایدر صفحه اصلی" },
  { key: "madaraneh-messages", label: "پیام‌های مادرانه" },
  { key: "madaraneh-visits", label: "بازدید مادرانه" },
];

export default function AdminSectionsTabs() {
  const [activeSection, setActiveSection] = useState<SectionKey>("children-management");

  return (
    <>
      <nav className="mt-6 rounded-2xl border border-emerald-100 bg-[#f9fdfb] p-3">
        <ul className="flex flex-wrap gap-2">
          {sectionItems.map((item) => {
            const isActive = activeSection === item.key;

            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => setActiveSection(item.key)}
                  className={`inline-flex items-center rounded-xl border px-4 py-2 text-sm transition-colors ${
                    isActive
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
                  }`}
                  aria-pressed={isActive}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {activeSection === "children-management" ? <AdminMediaManager /> : null}
      {activeSection === "hero-slider-management" ? <AdminHeroSliderManager /> : null}
      {activeSection === "madaraneh-messages" ? <AdminContactMessages /> : null}
      {activeSection === "madaraneh-visits" ? <AdminVisitAnalytics /> : null}
    </>
  );
}
