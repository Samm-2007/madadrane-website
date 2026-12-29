"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { MadarChild } from "@/data/madarChildren";

type ChildrenResponse = {
  children: MadarChild[];
};

type UploadResponse = {
  success?: boolean;
  url?: string;
  mediaType?: "image" | "video";
  message?: string;
};

function toDraft(child: MadarChild) {
  return {
    name: child.name ?? "",
    title: child.title ?? "",
    mainImage: child.mainImage ?? "",
    galleryImages: child.galleryImages ?? [],
    description: child.description ?? "",
    fullDescription: child.fullDescription ?? "",
    videoUrl: child.videoUrl ?? "",
  };
}

function isAcceptedImageUrl(url: string): boolean {
  return (
    url.startsWith("/") ||
    url.startsWith("http://") ||
    url.startsWith("https://")
  );
}

export default function AdminMediaManager() {
  const [children, setChildren] = useState<MadarChild[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState({
    name: "",
    title: "",
    mainImage: "",
    galleryImages: [] as string[],
    description: "",
    fullDescription: "",
    videoUrl: "",
  });
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);

  const selectedChild = useMemo(
    () => children.find((child) => child.id === selectedId),
    [children, selectedId]
  );

  async function loadChildren() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/madar-children");
      const result = (await response.json()) as ChildrenResponse;
      const list = result.children ?? [];
      setChildren(list);

      if (!selectedId && list[0]) {
        setSelectedId(list[0].id);
        setDraft(toDraft(list[0]));
      } else if (selectedId) {
        const updatedSelected = list.find((item) => item.id === selectedId);
        if (updatedSelected) {
          setDraft(toDraft(updatedSelected));
        } else if (list[0]) {
          setSelectedId(list[0].id);
          setDraft(toDraft(list[0]));
        }
      }
    } catch {
      setErrorMessage("خطا در دریافت داده‌های madarChild.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadChildren();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectChild(nextId: string) {
    setSelectedId(nextId);
    const child = children.find((item) => item.id === nextId);
    if (child) {
      setDraft(toDraft(child));
    }
    setStatusMessage("");
    setErrorMessage("");
  }

  function handleAddImageUrl() {
    const url = imageUrlInput.trim();

    if (!url) {
      return;
    }

    if (!isAcceptedImageUrl(url)) {
      setErrorMessage("برای تصویر از مسیر داخلی یا URL کامل http/https استفاده کنید.");
      return;
    }

    setDraft((prev) => {
      if (prev.galleryImages.includes(url)) {
        return prev;
      }
      const nextGallery = [...prev.galleryImages, url];
      return {
        ...prev,
        galleryImages: nextGallery,
        mainImage: prev.mainImage || url,
      };
    });

    setImageUrlInput("");
    setErrorMessage("");
  }

  function handleRemoveImage(url: string) {
    setDraft((prev) => {
      const nextGallery = prev.galleryImages.filter((item) => item !== url);
      const nextMainImage =
        prev.mainImage === url ? nextGallery[0] ?? "" : prev.mainImage;
      return {
        ...prev,
        galleryImages: nextGallery,
        mainImage: nextMainImage,
      };
    });
  }

  function handleSetMainImage(url: string) {
    setDraft((prev) => ({ ...prev, mainImage: url }));
  }

  function handleClearVisualContent() {
    setDraft((prev) => ({ ...prev, mainImage: "", galleryImages: [], videoUrl: "" }));
    setStatusMessage("همه محتوای تصویری/ویدیویی پاک شد. برای اعمال نهایی، ذخیره کنید.");
    setErrorMessage("");
  }

  async function uploadMedia(file: File, mediaKind: "image" | "video") {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const result = (await response.json()) as UploadResponse;

    if (!response.ok || !result.success || !result.url) {
      throw new Error(result.message ?? "آپلود انجام نشد.");
    }

    if (mediaKind === "image") {
      setDraft((prev) => {
        if (prev.galleryImages.includes(result.url!)) {
          return prev;
        }
        const nextGallery = [...prev.galleryImages, result.url!];
        return {
          ...prev,
          galleryImages: nextGallery,
          mainImage: prev.mainImage || result.url!,
        };
      });
    } else {
      setDraft((prev) => ({ ...prev, videoUrl: result.url! }));
    }
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setIsUploadingImage(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      await uploadMedia(file, "image");
      setStatusMessage("تصویر با موفقیت اضافه شد.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "خطا در آپلود تصویر.");
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function handleVideoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setIsUploadingVideo(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      await uploadMedia(file, "video");
      setStatusMessage("ویدیو با موفقیت اضافه شد.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "خطا در آپلود ویدیو.");
    } finally {
      setIsUploadingVideo(false);
    }
  }

  async function handleSave() {
    if (!selectedId) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const response = await fetch(`/api/admin/madar-children/${selectedId}/visual`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          title: draft.title.trim(),
          mainImage: draft.mainImage || draft.galleryImages[0] || "",
          galleryImages: draft.galleryImages,
          description: draft.description.trim(),
          fullDescription: draft.fullDescription,
          videoUrl: draft.videoUrl.trim() || null,
        }),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message ?? "ذخیره انجام نشد.");
      }

      await loadChildren();
      setStatusMessage("تغییرات محتوای تصویری با موفقیت ذخیره شد.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "خطا در ذخیره‌سازی.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-[#0D0D26]/70">
        در حال بارگذاری داده‌ها...
      </div>
    );
  }

  if (!children.length) {
    return (
      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
        آیتمی برای مدیریت پیدا نشد.
      </div>
    );
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="rounded-2xl border border-emerald-100 bg-[#f9fdfb] p-5">
        <label htmlFor="brand-select" className="block text-h6 text-[#0D0D26]/80">
          انتخاب آیتم از لیست مادَرچایلد
        </label>
        <select
          id="brand-select"
          value={selectedId}
          onChange={(event) => handleSelectChild(event.target.value)}
          className="mt-2 w-full rounded-xl border border-[#d9efe8] bg-white px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
        >
          {children.map((child) => (
            <option key={child.id} value={child.id}>
              {child.name} ({child.slug})
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <h2 className="text-h4 font-bold text-[#0D0D26]">مدیریت متن برند</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            type="text"
            value={draft.name}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="نام برند"
            className="w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
          />
          <input
            type="text"
            value={draft.title}
            onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="عنوان برند"
            className="w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
          />
        </div>

        <textarea
          value={draft.description}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, description: event.target.value }))
          }
          placeholder="توضیح کوتاه برند"
          rows={3}
          className="mt-4 w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
        />

        <textarea
          value={draft.fullDescription}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, fullDescription: event.target.value }))
          }
          placeholder="توضیح کامل برند (چند خطی)"
          rows={8}
          className="mt-4 w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
        />

        <p className="mt-2 text-xs text-[#0D0D26]/60">
          متن چندخطی شما با همان شکست خط‌ها در صفحه برند نمایش داده می‌شود.
        </p>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <h2 className="text-h4 font-bold text-[#0D0D26]">مدیریت تصویر</h2>

        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            value={imageUrlInput}
            onChange={(event) => setImageUrlInput(event.target.value)}
            placeholder="URL تصویر یا مسیر داخلی (مثال: https://... یا /uploads/...)"
            className="w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="rounded-xl bg-emerald-600 px-4 py-3 text-white"
          >
            افزودن مسیر تصویر
          </button>
        </div>

        <div className="mt-3">
          <label className="inline-flex cursor-pointer rounded-xl border border-emerald-600 px-4 py-2 text-emerald-700 hover:bg-emerald-50">
            {isUploadingImage ? "در حال آپلود..." : "آپلود تصویر"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={isUploadingImage}
            />
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {draft.galleryImages.map((url) => (
            <div key={url} className="rounded-xl border border-gray-200 p-3">
              <Image
                src={url}
                alt="preview"
                width={320}
                height={160}
                className="h-28 w-full rounded-lg object-cover bg-gray-100"
              />
              <p dir="ltr" className="mt-2 truncate text-xs text-[#0D0D26]/70">
                {url}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSetMainImage(url)}
                  className={`rounded-lg px-3 py-1 text-xs ${
                    draft.mainImage === url
                      ? "bg-emerald-600 text-white"
                      : "border border-emerald-600 text-emerald-700"
                  }`}
                >
                  تصویر اصلی
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(url)}
                  className="rounded-lg border border-red-300 px-3 py-1 text-xs text-red-700"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5">
        <h2 className="text-h4 font-bold text-[#0D0D26]">مدیریت ویدیو</h2>
        <div className="mt-3">
          <label className="inline-flex cursor-pointer rounded-xl border border-emerald-600 px-4 py-2 text-emerald-700 hover:bg-emerald-50">
            {isUploadingVideo ? "در حال آپلود..." : "آپلود ویدیو"}
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className="hidden"
              disabled={isUploadingVideo}
            />
          </label>
        </div>
        <input
          type="text"
          value={draft.videoUrl}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, videoUrl: event.target.value }))
          }
          placeholder="آدرس ویدیو (اختیاری)"
          className="mt-4 w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none focus:border-emerald-500"
        />
      </div>

      {selectedChild ? (
        <div className="rounded-2xl border border-emerald-100 bg-[#f9fdfb] p-5">
          <h3 className="text-h5 font-bold text-[#0D0D26]">
            آیتم انتخاب‌شده: {selectedChild.name}
          </h3>
          <p className="mt-2 text-sm text-[#0D0D26]/70">
            عنوان: {draft.title || "ندارد"} | تصویر اصلی فعلی:{" "}
            {draft.mainImage || "ندارد"} | تعداد تصاویر گالری: {draft.galleryImages.length} |
            ویدیو: {draft.videoUrl ? "دارد" : "ندارد"}
          </p>
        </div>
      ) : null}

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
          disabled={isSaving || !selectedId}
          className="rounded-xl bg-emerald-600 px-5 py-3 text-white disabled:opacity-60"
        >
          {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
        <button
          type="button"
          onClick={handleClearVisualContent}
          className="rounded-xl border border-red-300 px-5 py-3 text-red-700 hover:bg-red-50"
        >
          پاک کردن همه محتوا
        </button>
      </div>
    </section>
  );
}
