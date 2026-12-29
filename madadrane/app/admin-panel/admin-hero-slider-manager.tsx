"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Image from "next/image";
import type { HeroSlide } from "@/data/heroSlides";

type HeroSlidesResponse = {
  slides: HeroSlide[];
};

type UploadResponse = {
  success?: boolean;
  url?: string;
  message?: string;
};

function isAcceptedImageUrl(url: string): boolean {
  return (
    url.startsWith("/") ||
    url.startsWith("http://") ||
    url.startsWith("https://")
  );
}

export default function AdminHeroSliderManager() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadSlides() {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/hero-slides");
      const result = (await response.json()) as HeroSlidesResponse;
      setSlides(result.slides ?? []);
    } catch {
      setErrorMessage("خطا در دریافت اسلایدها.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadSlides();
  }, []);

  function addSlideWithImageUrl(url: string) {
    const trimmed = url.trim();
    if (!trimmed) {
      return;
    }
    if (!isAcceptedImageUrl(trimmed)) {
      setErrorMessage("برای تصویر از مسیر داخلی یا URL کامل http/https استفاده کنید.");
      return;
    }

    const nextIndex = slides.length + 1;
    const nextSlide: HeroSlide = {
      id: `slide-${crypto.randomUUID()}`,
      image: trimmed,
      title: `اسلاید ${nextIndex}`,
    };

    setSlides((prev) => [...prev, nextSlide]);
    setNewImageUrl("");
    setErrorMessage("");
  }

  function handleRemoveSlide(id: string) {
    setSlides((prev) => prev.filter((slide) => slide.id !== id));
  }

  function handleChangeSlide(id: string, key: "title" | "image", value: string) {
    setSlides((prev) =>
      prev.map((slide) => (slide.id === id ? { ...slide, [key]: value } : slide))
    );
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setIsUploading(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as UploadResponse;

      if (!response.ok || !result.success || !result.url) {
        throw new Error(result.message ?? "آپلود تصویر انجام نشد.");
      }

      addSlideWithImageUrl(result.url);
      setStatusMessage("تصویر با موفقیت آپلود و به اسلایدر اضافه شد.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "خطا در آپلود تصویر.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const normalized = slides
        .map((slide) => ({
          ...slide,
          title: slide.title.trim() || "اسلاید",
          image: slide.image.trim(),
        }))
        .filter((slide) => slide.image);

      const response = await fetch("/api/admin/hero-slides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slides: normalized }),
      });

      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        throw new Error(result.message ?? "ذخیره اسلایدر انجام نشد.");
      }

      await loadSlides();
      setStatusMessage("تغییرات اسلایدر با موفقیت ذخیره شد.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "خطا در ذخیره‌سازی.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-[#0D0D26]/70">
        در حال بارگذاری اسلایدر...
      </div>
    );
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <h2 className="text-h4 font-bold text-[#0D0D26]">مدیریت تصاویر اسلایدر</h2>

        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            value={newImageUrl}
            onChange={(event) => setNewImageUrl(event.target.value)}
            placeholder="URL تصویر یا مسیر داخلی (مثال: /uploads/... یا https://...)"
            className="w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={() => addSlideWithImageUrl(newImageUrl)}
            className="rounded-xl bg-emerald-600 px-4 py-3 text-white"
          >
            افزودن اسلاید
          </button>
        </div>

        <div className="mt-3">
          <label className="inline-flex cursor-pointer rounded-xl border border-emerald-600 px-4 py-2 text-emerald-700 hover:bg-emerald-50">
            {isUploading ? "در حال آپلود..." : "آپلود تصویر اسلاید"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <h3 className="text-h5 font-bold text-[#0D0D26]">لیست اسلایدها ({slides.length})</h3>

        {!slides.length ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            هنوز اسلایدی ثبت نشده است.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {slides.map((slide, index) => (
              <div key={slide.id} className="rounded-xl border border-gray-200 p-3">
                <Image
                  src={slide.image}
                  alt={slide.title || `slide-${index + 1}`}
                  width={600}
                  height={300}
                  className="h-32 w-full rounded-lg object-cover bg-gray-100"
                />

                <div className="mt-3 space-y-2">
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(event) =>
                      handleChangeSlide(slide.id, "title", event.target.value)
                    }
                    placeholder="عنوان اسلاید"
                    className="w-full rounded-lg border border-[#d9efe8] px-3 py-2 text-sm text-[#0D0D26] outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={slide.image}
                    onChange={(event) =>
                      handleChangeSlide(slide.id, "image", event.target.value)
                    }
                    placeholder="مسیر تصویر"
                    dir="ltr"
                    className="w-full rounded-lg border border-[#d9efe8] px-3 py-2 text-xs text-[#0D0D26] outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="mt-3 flex justify-between gap-2">
                  <span className="text-xs text-[#0D0D26]/60">اسلاید {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSlide(slide.id)}
                    className="rounded-lg border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {errorMessage ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-red-700">{errorMessage}</p>
      ) : null}

      {statusMessage ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-emerald-700">
          {statusMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-xl bg-emerald-600 px-5 py-3 text-white disabled:opacity-60"
        >
          {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات اسلایدر"}
        </button>
      </div>
    </section>
  );
}
