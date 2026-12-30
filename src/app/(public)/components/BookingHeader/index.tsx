"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import BookingBrandMark from "@/components/common/BookingBrandMark";
import "./index.scss";

const NAV_LINKS = [
  { id: "tim-san", label: "Tìm sân & phòng", href: "/tim-san" },
  { id: "kham-pha", label: "Cơ sở nổi bật", href: "/#kham-pha" },
  { id: "dat-thu", label: "Đặt thử ngay", href: "/#dat-thu" },
  { id: "doi-tac", label: "Hợp tác mở cơ sở", href: "/#doi-tac" },
];

export default function BookingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState<string>("kham-pha");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showLightHeader = isScrolled || mobileMenuOpen;

  return (
    <header
      className={clsx(
        "booking-header fixed top-0 inset-x-0 z-50 w-full",
        showLightHeader ? "is-scrolled" : "is-transparent",
      )}
    >
      <div className="booking-header-inner flex h-[68px] md:h-[74px] items-center justify-between px-5 sm:px-6">
        <BookingBrandMark
          variant="commercial"
          tone={showLightHeader ? "dark" : "light"}
        />

        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-7"
        >
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = activeLink === item.id;
              const linkClassName = clsx(
                "booking-nav-link text-[14px] font-semibold transition-colors",
                isActive && "is-active",
                showLightHeader
                  ? isActive
                    ? "text-[#0F172A]"
                    : "text-[#475569] hover:text-[#0F172A]"
                  : "text-white/95 hover:text-white",
              );
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setActiveLink(item.id)}
                    className={linkClassName}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/login"
            className={clsx(
              "inline-flex h-[42px] items-center justify-center rounded-xl px-4 text-[14px] font-semibold transition-colors",
              showLightHeader
                ? "text-[#0F172A] hover:bg-[#F1F5F9]"
                : "text-white hover:bg-white/15",
            )}
          >
            Đăng nhập
          </Link>
          <Link
            href="/register"
            className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[14px] font-bold text-white shadow-sm shadow-[#EB2F33]/25 transition-all hover:-translate-y-[1px]"
          >
            Mở trang đặt lịch
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
          className={clsx(
            "lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer",
            showLightHeader
              ? "border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
              : "border-white/30 bg-white/15 text-white hover:bg-white/25",
          )}
        >
          {mobileMenuOpen ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E2E8F0] shadow-lg px-5 py-4">
          <ul className="flex flex-col gap-1 pb-4 border-b border-[#E2E8F0]">
            {NAV_LINKS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => {
                    setActiveLink(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="block rounded-xl px-3 py-2.5 text-[15px] font-semibold text-[#0F172A] hover:bg-[#EAF6FC] hover:text-[#1E7EB0] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3 pt-4">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[14px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Đăng nhập
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-[14px] font-bold text-white"
            >
              Mở trang đặt lịch
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
