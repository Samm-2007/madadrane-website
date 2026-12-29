"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade, Navigation } from "swiper/modules";
import { heroSlides as fallbackSlides, type HeroSlide } from "@/data/heroSlides";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import "swiper/css/navigation";

type HeroSlidesResponse = {
  slides?: HeroSlide[];
};

export default function HeroPoster() {
  const [isMobile, setIsMobile] = useState(false);
  const [slides, setSlides] = useState<HeroSlide[]>(fallbackSlides);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSlides() {
      try {
        const response = await fetch("/api/hero-slides");
        const result = (await response.json()) as HeroSlidesResponse;
        const fromApi = (result.slides ?? []).filter((slide) => slide.image?.trim());

        if (isMounted && fromApi.length) {
          setSlides(fromApi);
        }
      } catch {
        // fallbackSlides remains active when API fails.
      }
    }

    loadSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScroll = () => {
      rafId = null;
      setScrollY(window.scrollY || 0);
    };

    const onScroll = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(updateScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const desktopParallax = Math.min(scrollY * 0.1, 44);
  const desktopOpacity = Math.max(1 - scrollY / 1100, 0.8);

  return (
    <section
      className="relative w-full overflow-hidden px-3 md:px-0 pt-2 md:pt-0 will-change-transform"
      style={
        isMobile
          ? undefined
          : {
              transform: `translateY(-${desktopParallax}px)`,
              opacity: desktopOpacity,
            }
      }
    >
      <Swiper
        modules={[Autoplay, Pagination, EffectFade, Navigation]}
        effect={isMobile ? undefined : "fade"}
        fadeEffect={isMobile ? undefined : { crossFade: true }}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: !isMobile,
        }}
        pagination={{
          clickable: true,
          renderBullet: (index: number, className: string) => {
            return `
              <span class="${className} logo-bullet">
                <img src="/icons/minimalLogoGray.svg" class="logo-gray" alt="" />
                <img src="/icons/minimalLogoGreen.svg" class="logo-green" alt="" />
              </span>
            `;
          },
        }}
        navigation={
          isMobile
            ? false
            : {
                prevEl: ".swiper-button-prev-custom",
                nextEl: ".swiper-button-next-custom",
              }
        }
        grabCursor={true}
        touchEventsTarget="container"
        speed={800}
        className="w-full h-full hero-swiper"
        dir="rtl"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full h-[200px] sm:h-[280px] md:h-[calc(100vh-82px)] md:min-h-[calc(100vh-82px)] rounded-xl md:rounded-none overflow-hidden">
              {/* Background Image */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority
                className="object-cover"
                sizes="100vw"
              />

              {/* Gradient Overlay - only on desktop */}
              <div className="hidden md:block absolute inset-0 bg-linear-to-l from-black/70 via-black/40 to-transparent" />
              <div className="hidden md:block absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />

              {/* Content */}
              {/* <div className="absolute inset-0 flex items-center">
                <div className="container mx-auto px-6 lg:px-16">
                  <div className="max-w-2xl mr-auto text-right"> */}
              {/* Subtitle */}
              {/* <span className="text-subtitle-sm inline-block px-4 py-2 mb-4 font-medium text-emerald-400 bg-emerald-500/10 backdrop-blur-sm rounded-full border border-emerald-500/20 animate-fade-in-down">
                      {slide.subtitle}
                    </span> */}

              {/* Title */}
              {/* <h1 className="text-display text-white mb-6 animate-fade-in-up">
                      {slide.title}
                    </h1> */}

              {/* Description */}
              {/* <p className="text-lead text-white/80 mb-8 animate-fade-in-up animation-delay-200">
                      {slide.description}
                    </p> */}

              {/* CTA Buttons */}
              {/* <div className="flex flex-wrap gap-4 animate-fade-in-up animation-delay-300">
                      <button className="group relative px-8 py-4 bg-emerald-500 text-white text-button-lg rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/30 hover:scale-105">
                        <span className="relative z-10">شروع خرید</span>
                        <div className="absolute inset-0 bg-linear-to-r from-emerald-600 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </button>
                      <button className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white text-button-lg rounded-xl border border-white/20 transition-all duration-300 hover:bg-white/20 hover:scale-105">
                        اطلاعات بیشتر
                      </button>
                    </div> */}
              {/* </div>
                </div>
              </div> */}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons - Desktop only */}
      <button className="swiper-button-prev-custom hidden md:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center bg-white/10 backdrop-blur-sm rounded-full border border-white/20 text-white transition-all duration-300 hover:bg-white/20 hover:scale-110 group">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-5 h-5 transition-transform group-hover:-translate-x-0.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
      </button>
      <button className="swiper-button-next-custom hidden md:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 items-center justify-center bg-white/10 backdrop-blur-sm rounded-full border border-white/20 text-white transition-all duration-300 hover:bg-white/20 hover:scale-110 group">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-5 h-5 transition-transform group-hover:translate-x-0.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.25 4.5l7.5 7.5-7.5 7.5"
          />
        </svg>
      </button>
      {/* Decorative Elements - Desktop only */}
      <div className="hidden md:block absolute bottom-0 left-0 right-0 h-8 bg-linear-to-t from-background to-transparent z-10 pointer-events-none" />

      {/* Custom Styles */}
      <style jsx global>{`
        .hero-swiper .swiper-pagination {
          bottom: 0.75rem !important;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          z-index: 20;
        }

        @media (min-width: 768px) {
          .hero-swiper .swiper-pagination {
            bottom: 2.5rem !important;
            gap: 1rem;
          }
        }

        .logo-bullet {
          position: relative;
          width: 20px !important;
          height: 18px !important;
          background: transparent !important;
          border-radius: 0 !important;
          opacity: 1 !important;
          cursor: pointer;
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }

        @media (min-width: 768px) {
          .logo-bullet {
            width: 32px !important;
            height: 30px !important;
          }
        }

        .logo-bullet:hover {
          transform: scale(1.2);
        }

        .logo-bullet .logo-gray,
        .logo-bullet .logo-green {
          position: absolute;
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1),
            transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .logo-bullet .logo-gray {
          opacity: 1;
          transform: scale(1);
        }

        .logo-bullet .logo-green {
          opacity: 0;
          transform: scale(0.8);
        }

        /* Active state - show green logo */
        .logo-bullet.swiper-pagination-bullet-active .logo-gray {
          opacity: 0;
          transform: scale(0.8);
        }

        .logo-bullet.swiper-pagination-bullet-active .logo-green {
          opacity: 1;
          transform: scale(1);
        }

        /* Hover state - show green logo */
        .logo-bullet:hover .logo-gray {
          opacity: 0;
          transform: scale(0.8);
        }

        .logo-bullet:hover .logo-green {
          opacity: 1;
          transform: scale(1);
        }

        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-down {
          animation: fade-in-down 0.6s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }

        .animation-delay-300 {
          animation-delay: 0.3s;
          opacity: 0;
        }

        .hero-swiper .swiper-slide-active .animate-fade-in-down,
        .hero-swiper .swiper-slide-active .animate-fade-in-up {
          animation-play-state: running;
        }

        .hero-swiper
          .swiper-slide:not(.swiper-slide-active)
          .animate-fade-in-down,
        .hero-swiper
          .swiper-slide:not(.swiper-slide-active)
          .animate-fade-in-up {
          opacity: 0;
        }
      `}</style>
    </section>
  );
}
