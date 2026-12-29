"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { href: "/work", label: "کارها" },
  { href: "/#services", label: "خدمات" },
  { href: "/aboutUs", label: "قصه‌ی ما" },
  { href: "/suggestForm", label: "تماس" },
];

const mobileNavigation = [{ href: "/", label: "خانه" }, ...navigation];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isHome = pathname === "/";
  const isOverlay = isHome && !isScrolled && !isMenuOpen;

  const isCurrentPage = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <header
        className={`agency-header ${isHome ? "agency-header--home" : "agency-header--inner"} ${
          isOverlay ? "agency-header--overlay" : "agency-header--solid"
        }`}
      >
        <div className="agency-shell agency-header__inner">
          <Link href="/" className="agency-logo" aria-label="مادرانه، صفحه‌ی اصلی">
            <Image
              src="/icons/orginalLogo.svg"
              alt=""
              width={60}
              height={45}
              className="agency-logo__mark"
              priority
            />
            <Image
              src="/icons/nameLogo.svg"
              alt="مادرانه"
              width={125}
              height={24}
              className="agency-logo__name"
              priority
            />
          </Link>

          <nav className="agency-nav" aria-label="ناوبری اصلی">
            {navigation.map((item) => {
              const active =
                item.href === "/work"
                  ? pathname.startsWith("/work")
                  : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "is-active" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="agency-header__actions">
            <Link href="/suggestForm" className="agency-brief-link">
              شروع همکاری
              <span aria-hidden="true">↗</span>
            </Link>
            <button
              type="button"
              className="agency-menu-button"
              aria-label="باز کردن منو"
              aria-expanded={isMenuOpen}
              aria-controls="agency-mobile-menu"
              onClick={() => setIsMenuOpen(true)}
            >
              <Image
                src="/icons/text-align-justify.svg"
                alt=""
                width={24}
                height={24}
              />
            </button>
          </div>
        </div>
      </header>

      <div
        id="agency-mobile-menu"
        className={`agency-menu ${isMenuOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="منوی اصلی"
        aria-hidden={!isMenuOpen}
      >
        <div className="agency-menu__top agency-shell">
          <Link href="/" className="agency-logo agency-logo--menu" onClick={closeMenu}>
            <Image src="/icons/orginalLogo.svg" alt="" width={60} height={45} />
            <Image src="/icons/nameLogo.svg" alt="مادرانه" width={125} height={24} />
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            className="agency-menu__close"
            aria-label="بستن منو"
            onClick={closeMenu}
          >
            <Image src="/icons/x.svg" alt="" width={24} height={24} />
          </button>
        </div>

        <div className="agency-menu__body agency-shell">
          <nav aria-label="ناوبری موبایل">
            {mobileNavigation.map((item) => {
              const isActive = isCurrentPage(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive ? "is-active" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  onClick={closeMenu}
                >
                {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="agency-menu__footer">
            <p>شروع یک گفت‌وگوی خوب</p>
            <a href="tel:+98614259648" dir="ltr">
              +98 61 4259 648
            </a>
            <span>دزفول، مرکز خرید مادر، طبقه‌ی پنجم</span>
          </div>
        </div>
      </div>
    </>
  );
}
