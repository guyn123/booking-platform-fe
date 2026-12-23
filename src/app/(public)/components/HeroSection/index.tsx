"use client";

import { FormEvent } from "react";
import {
  DISTRICT_OPTIONS,
  TIME_RANGE_OPTIONS,
  VENUE_CATEGORIES,
  VenueCategoryId,
} from "../landing-data";
import "./index.scss";

export interface HeroSearchFilters {
  category: VenueCategoryId;
  district: string;
  date: string;
  timeRange: string;
}

interface HeroSectionProps {
  filters: HeroSearchFilters;
  onFiltersChange: (next: HeroSearchFilters) => void;
  onSearchSubmit: () => void;
}

const TRUST_HIGHLIGHTS = [
  "Giờ trống cập nhật theo thời gian thực",
  "Xác nhận tức thì · Không trùng lịch",
  "Không phí đặt chỗ ẩn",
];

export default function HeroSection({
  filters,
  onFiltersChange,
  onSearchSubmit,
}: HeroSectionProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearchSubmit();
  };

  return (
    <section className="relative bg-[#F8FAFC] pb-10 sm:pb-12">
      <div className="hero-commercial relative overflow-hidden pt-[104px] pb-[112px] sm:pt-[120px] sm:pb-[132px] lg:pt-[134px] lg:pb-[148px]">
        <div
          className="hero-commercial-bg absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hero-commercial-scrim absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 xl:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/18 backdrop-blur-sm border border-white/25 px-3.5 py-1.5 mb-5">
                <span
                  className="h-2 w-2 rounded-full bg-[#EB2F33] ring-2 ring-white/70"
                  aria-hidden="true"
                />
                <span className="text-[12px] sm:text-[13px] font-semibold text-white tracking-wide">
                  Nền tảng đặt sân thể thao & phòng học nhóm trực tuyến
                </span>
              </div>

              <h1 className="text-[38px] sm:text-[52px] lg:text-[60px] font-extrabold leading-[1.05] tracking-[-0.03em] text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.12)]">
                Thấy giờ trống.
                <br />
                Chạm là giữ chỗ.
              </h1>

              <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.68] text-white/95 max-w-[540px]">
                Tìm sân cầu lông, pickleball, bóng đá mini hay phòng học nhóm
                gần bạn. Xem lịch trống thật, chốt giờ trong vài giây — không
                cần gọi điện hay chờ tin nhắn.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#kham-pha"
                  className="inline-flex h-[48px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white shadow-lg shadow-[#EB2F33]/30 transition-all hover:-translate-y-0.5"
                >
                  <span>Khám phá cơ sở trống</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>

                <a
                  href="#dat-thu"
                  className="inline-flex h-[48px] items-center justify-center rounded-xl bg-white/16 hover:bg-white/24 backdrop-blur-sm border border-white/35 px-5 text-[14px] font-semibold text-white transition-colors"
                >
                  Trải nghiệm đặt thử
                </a>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-white/90">
                {TRUST_HIGHLIGHTS.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 15 15"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="7.5" cy="7.5" r="7.5" fill="#FFFFFF" fillOpacity="0.22" />
                      <path
                        d="M4.5 7.7L6.5 9.7L10.6 5.5"
                        stroke="#FFFFFF"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden lg:flex lg:col-span-5 justify-end">
              <div className="w-full max-w-[330px] rounded-2xl bg-white/95 backdrop-blur-md p-5 shadow-xl shadow-[#0F172A]/12 border border-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-bold text-[#059669]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    Đang mở đặt lịch
                  </span>
                  <span className="text-[12px] font-semibold text-[#64748B]">
                    Hôm nay
                  </span>
                </div>
                <p className="mt-3 text-[16px] font-extrabold text-[#0F172A]">
                  120+ khung giờ đẹp đang trống
                </p>
                <p className="mt-1 text-[13px] text-[#475569] leading-relaxed">
                  Lịch đồng bộ trực tiếp với chủ cơ sở tại Hà Nội & TP.HCM.
                </p>
                <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[#1E7EB0]">
                    Sân cầu lông · Pickleball · Phòng học
                  </span>
                  <span className="font-extrabold text-[#EB2F33]">1 chạm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Commercial OTA Search Bar */}
      <div className="relative z-20 max-w-[1160px] mx-auto px-5 sm:px-6 -mt-[64px] sm:-mt-[54px]">
        <form
          onSubmit={handleSubmit}
          aria-label="Tìm kiếm sân thể thao hoặc phòng học nhóm"
          className="hero-search-dock rounded-2xl bg-white border border-[#E2E8F0] p-3 sm:p-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_1fr_1fr_auto] gap-3 items-end">
            <div className="flex flex-col gap-1.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 border border-[#E2E8F0] focus-within:border-[#329DD2] focus-within:bg-white transition-colors">
              <label
                htmlFor="hero-search-category"
                className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Loại hình
              </label>
              <select
                id="hero-search-category"
                value={filters.category}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    category: e.target.value as VenueCategoryId,
                  })
                }
                className="w-full bg-transparent text-[14px] font-semibold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {VENUE_CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 border border-[#E2E8F0] focus-within:border-[#329DD2] focus-within:bg-white transition-colors">
              <label
                htmlFor="hero-search-district"
                className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Khu vực / Quận
              </label>
              <select
                id="hero-search-district"
                value={filters.district}
                onChange={(e) =>
                  onFiltersChange({ ...filters, district: e.target.value })
                }
                className="w-full bg-transparent text-[14px] font-semibold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {DISTRICT_OPTIONS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 border border-[#E2E8F0] focus-within:border-[#329DD2] focus-within:bg-white transition-colors">
              <label
                htmlFor="hero-search-date"
                className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Ngày đặt
              </label>
              <input
                id="hero-search-date"
                type="date"
                value={filters.date}
                onChange={(e) =>
                  onFiltersChange({ ...filters, date: e.target.value })
                }
                className="w-full bg-transparent text-[14px] font-semibold text-[#0F172A] focus:outline-none cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 border border-[#E2E8F0] focus-within:border-[#329DD2] focus-within:bg-white transition-colors">
              <label
                htmlFor="hero-search-time"
                className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
              >
                Khung giờ
              </label>
              <select
                id="hero-search-time"
                value={filters.timeRange}
                onChange={(e) =>
                  onFiltersChange({ ...filters, timeRange: e.target.value })
                }
                className="w-full bg-transparent text-[14px] font-semibold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                {TIME_RANGE_OPTIONS.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="md:col-span-2 lg:col-span-1 inline-flex h-[58px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-7 text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5 cursor-pointer shrink-0"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="5.2"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M12.2 12.2L15.8 15.8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Tìm chỗ trống</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
