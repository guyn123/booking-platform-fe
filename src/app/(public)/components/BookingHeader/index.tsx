"use client";

import { useState } from "react";
import Link from "next/link";
import BookingBrandMark from "@/components/common/BookingBrandMark";
import "./index.scss";

const NAV_LINKS = [
  { label: "Cách hoạt động", href: "#cach-hoat-dong" },
  { label: "Tính năng", href: "#tinh-nang" },
  { label: "Đặt thử", href: "#dat-thu" },
];

export default function BookingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="booking-header sticky top-0 z-40 w-full">
      <div className="booking-header-inner flex h-[64px] md:h-[70px] items-center justify-between px-5 sm:px-6">
        <BookingBrandMark />

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center"
        >
          <ul className="flex items-center gap-7 lg:gap-8">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[14px] font-medium text-[#14213D] hover:text-[#2446D8] transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <span className="booking-header-divider mx-6" aria-hidden="true" />

          <div className="flex items-center gap-6">
            <Link
              href="/login"
              className="text-[14px] font-semibold text-[#14213D] hover:text-[#2446D8] transition-colors"
            >
              Đăng nhập
            </Link>
            <a
              href="#dat-thu"
              className="inline-flex h-[44px] items-center justify-center bg-[#14213D] hover:bg-[#1E3159] px-5 text-[14px] font-semibold text-white transition-colors"
            >
              Mở trang đặt lịch
            </a>
          </div>
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center border-2 border-[#14213D] bg-white text-[#14213D]"
        >
          {mobileMenuOpen ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 4L14 14M14 4L4 14"
                stroke="#14213D"
                strokeWidth="2"
                strokeLinecap="square"
              />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5"
                stroke="#14213D"
                strokeWidth="2"
                strokeLinecap="square"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="booking-header-mobile-menu md:hidden px-5 py-4">
          <ul className="flex flex-col gap-3 pb-4 border-b border-[#CBD5E1]">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1 text-[15px] font-semibold text-[#14213D] hover:text-[#2446D8]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 pt-4">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-[44px] items-center justify-center border-2 border-[#14213D] bg-white text-[14px] font-semibold text-[#14213D]"
            >
              Đăng nhập
            </Link>
            <a
              href="#dat-thu"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-[44px] items-center justify-center bg-[#14213D] text-[14px] font-semibold text-white"
            >
              Mở trang đặt lịch
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
