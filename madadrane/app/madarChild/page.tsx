"use client";

import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";
import Header from "@/components/header";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { MadarChild as MadarChildType } from "@/data/madarChildren";

type ChildrenResponse = {
  children: MadarChildType[];
};
const MEDIA_FALLBACK_IMAGE = "/icons/minimalLogo.svg";

export default function MadarChild() {
  const router = useRouter();
  const [clickedId, setClickedId] = useState<string | null>(null);
  const [madarChildren, setMadarChildren] = useState<MadarChildType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const initialVisibleCount = 8;

  const handleObjectClick = (slug: string, id: string) => {
    setClickedId(id);
    setTimeout(() => {
      router.push(`/madarChild/${slug}`);
    }, 350);
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchChildren() {
      try {
        const response = await fetch("/api/madar-children");
        const result = (await response.json()) as ChildrenResponse;
        if (isMounted) {
          setMadarChildren(result.children ?? []);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchChildren();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-white max-w-[1920px] mx-auto">
      <Header />
      <div className="w-full flex items-center justify-around">
        <div className="w-11/12 h-1 border-b border-gray-900"></div>
      </div>

      {/* Section Title - بچه های مادرانه */}
      <section className="w-full py-10">
        <div className="container mx-auto px-6">
          <div className="flex justify-center mb-10">
            <div className="relative inline-block">
              <Image
                src="/icons/smallGreenCover.svg"
                alt="Green Cover"
                width={253}
                height={122}
                className="w-auto h-auto"
              />
              <span className="absolute inset-0 flex items-center justify-center ml-15 text-h4 text-white font-bold persian-text pr-6">
                بچه های مادرانه
              </span>
            </div>
          </div>

          {/* Grid of 12 Objects */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
            {isLoading ? (
              <div className="col-span-full rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-center text-[#0D0D26]/70">
                در حال بارگذاری...
              </div>
            ) : null}

            {!isLoading && !madarChildren.length ? (
              <div className="col-span-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-amber-900">
                محتوایی برای نمایش وجود ندارد.
              </div>
            ) : null}

            {(showAll ? madarChildren : madarChildren.slice(0, initialVisibleCount)).map((child) => (
              <div
                key={child.id}
                onClick={() => handleObjectClick(child.slug, child.id)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 ${
                  clickedId === child.id
                    ? "scale-95 border-[#21a98f] bg-[#21a98f] shadow-md"
                    : "border-gray-200 bg-gray-50 hover:scale-[1.03] hover:shadow-md"
                }`}
              >
                <div className="relative w-full aspect-[4/3]">
                  <Image
                    src={child.mainImage || child.galleryImages[0] || MEDIA_FALLBACK_IMAGE}
                    alt={child.name}
                    fill
                    className={`object-cover transition-transform duration-300 ${
                      clickedId === child.id
                        ? "scale-105 opacity-0"
                        : "group-hover:scale-105"
                    }`}
                  />

                  {clickedId === child.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#21a98f] transition-opacity duration-200">
                      <Image
                        src="/icons/greenjpg%20copy.jpg"
                        alt="Selected Item"
                        width={120}
                        height={120}
                        className="w-16 md:w-20 h-auto object-contain animate-pulse"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Show All Button */}
          {!isLoading && madarChildren.length > initialVisibleCount && !showAll ? (
            <div className="flex justify-center mt-10">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="relative inline-block cursor-pointer hover:scale-105 transition-transform"
              >
                <Image
                  src="/icons/smallBlueCover.svg"
                  alt="Blue Cover"
                  width={211}
                  height={102}
                  className="w-auto h-auto"
                />
                <span className="absolute inset-0 flex items-center justify-center ml-13 text-button text-white font-bold persian-text pr-4">
                  نمایش همه
                </span>
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <ContactSection />
      <Footer />
    </div>
  );
}
