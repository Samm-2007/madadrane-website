"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { MadarChild } from "@/data/madarChildren";

const MEDIA_FALLBACK_IMAGE = "/icons/minimalLogo.svg";

type ChildDetailViewProps = {
  child: MadarChild;
};

export default function ChildDetailView({ child }: ChildDetailViewProps) {
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const galleryImages = useMemo(() => {
    if (child.galleryImages.length > 0) {
      return child.galleryImages;
    }

    if (child.mainImage) {
      return [child.mainImage];
    }

    return [MEDIA_FALLBACK_IMAGE];
  }, [child.galleryImages, child.mainImage]);

  const safeMainImageIndex =
    galleryImages[mainImageIndex] !== undefined ? mainImageIndex : 0;

  const handleThumbnailClick = (index: number) => {
    if (index === safeMainImageIndex || isAnimating) {
      return;
    }

    setIsAnimating(true);
    setTimeout(() => {
      setMainImageIndex(index);
      setTimeout(() => {
        setIsAnimating(false);
      }, 300);
    }, 150);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row-reverse gap-6 items-start">
        <div className="relative flex-1 w-full">
          <div className="relative w-full aspect-[16/9] overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm">
            <Image
              src={galleryImages[safeMainImageIndex]}
              alt={child.name}
              fill
              className={`object-cover transition-all duration-300 ${
                isAnimating ? "scale-95 opacity-0" : "scale-100 opacity-100"
              }`}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 md:gap-4 mt-6">
        {galleryImages.map((image, index) => (
          <div
            key={`${image}-${index}`}
            onClick={() => handleThumbnailClick(index)}
            className={`group relative cursor-pointer overflow-hidden rounded-xl border transition-all duration-300 ${
              safeMainImageIndex === index
                ? "scale-105 border-[#21a98f] shadow-[0_0_0_3px_rgba(33,169,143,0.25)]"
                : "border-gray-200 opacity-80 hover:scale-105 hover:opacity-100"
            }`}
          >
            <div className="relative w-20 md:w-28 aspect-[4/3]">
              <Image
                src={image}
                alt={`Gallery ${index + 1}`}
                fill
                className={`object-cover transition-transform duration-300 ${
                  safeMainImageIndex === index ? "scale-105" : "group-hover:scale-105"
                }`}
              />
            </div>
          </div>
        ))}
      </div>

      {child.videoUrl ? (
        <div className="mt-8">
          <h3 className="text-h5 font-bold text-[#0D0D26] mb-3">ویدیو</h3>
          <video
            src={child.videoUrl}
            controls
            className="w-full rounded-2xl border border-gray-200 bg-black/90"
          />
        </div>
      ) : null}

      <div className="mt-10 md:mt-12">
        {child.title ? (
          <h2 className="mb-3 text-h4 font-bold text-[#0D0D26] persian-text">{child.title}</h2>
        ) : null}
        {child.description ? (
          <p className="mb-4 text-body-sm md:text-body text-gray-700 leading-loose text-justify persian-text">
            {child.description}
          </p>
        ) : null}
        <p className="text-body-sm md:text-body text-gray-700 leading-loose text-justify persian-text whitespace-pre-line break-words">
          {child.fullDescription}
        </p>
      </div>
    </div>
  );
}
