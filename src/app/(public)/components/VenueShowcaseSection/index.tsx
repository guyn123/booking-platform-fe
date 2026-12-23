"use client";

import { useState } from "react";
import clsx from "clsx";
import {
  FeaturedVenue,
  VENUE_CATEGORIES,
  VenueCategoryId,
} from "../landing-data";
import { VenueCard } from "./VenueCard";

interface VenueShowcaseSectionProps {
  venues: FeaturedVenue[];
  activeCategory: VenueCategoryId;
  activeDistrict: string;
  activeTimeRange: string;
  onSelectCategory: (category: VenueCategoryId) => void;
  onResetFilters: () => void;
  onBookSlot: (venueId: string, slotStart?: string) => void;
}

function CategoryIcon({ category }: { category: VenueCategoryId }) {
  if (category === "all") {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="10" y="2.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="2.5" y="10" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="10" y="10" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (category === "badminton") {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M12.5 3.5L7.5 11.5L6.5 10.5L14.5 5.5L12.5 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="5.2" cy="12.8" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (category === "pickleball") {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="4.5" y="2" width="7" height="9" rx="3.2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 11V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="14" cy="13.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (category === "football") {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6" />
        <polygon points="9,6 11.6,7.9 10.6,11 7.4,11 6.4,7.9" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  if (category === "tennis") {
    return (
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M4.5 4.8C6.6 6.8 6.6 11.2 4.5 13.2M13.5 4.8C11.4 6.8 11.4 11.2 13.5 13.2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="13" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 15.5H12M9 13V15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function VenueShowcaseSection({
  venues,
  activeCategory,
  activeDistrict,
  activeTimeRange,
  onSelectCategory,
  onResetFilters,
  onBookSlot,
}: VenueShowcaseSectionProps) {
  const [favorites, setFavorites] = useState<string[]>([]);

  const handleToggleFavorite = (venueId: string) => {
    setFavorites((prev) =>
      prev.includes(venueId)
        ? prev.filter((id) => id !== venueId)
        : [...prev, venueId],
    );
  };

  const hasExtraFilters =
    activeCategory !== "all" ||
    activeDistrict !== "Tất cả khu vực" ||
    activeTimeRange !== "Mọi khung giờ";

  return (
    <section id="kham-pha" className="bg-[#F8FAFC] py-10 sm:py-14 lg:py-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-6">
        {/* Category Filter Strip */}
        <div
          role="tablist"
          aria-label="Lọc theo loại hình sân và phòng"
          className="flex items-center gap-2.5 overflow-x-auto pb-3 -mx-5 px-5 sm:mx-0 sm:px-0"
        >
          {VENUE_CATEGORIES.map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(item.id)}
                className={clsx(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-bold transition-all cursor-pointer border",
                  isActive
                    ? "bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0] shadow-xs"
                    : "bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2]/60 hover:text-[#0F172A]",
                )}
              >
                <CategoryIcon category={item.id} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Section Header */}
        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#1E7EB0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EB2F33]" />
              Điểm đến được đặt nhiều hôm nay
            </span>
            <h2 className="mt-1.5 text-[26px] sm:text-[34px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
              Cơ sở nổi bật đang có giờ trống
            </h2>
          </div>

          <div className="flex items-center gap-3 text-[13px]">
            <span className="font-semibold text-[#475569]">
              Hiển thị <strong className="text-[#0F172A]">{venues.length}</strong> cơ sở
            </span>
            {hasExtraFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="rounded-full bg-white border border-[#E2E8F0] hover:border-[#329DD2] px-3.5 py-1.5 text-[12px] font-bold text-[#1E7EB0] transition-colors cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        </div>

        {/* Venue Grid or Empty State */}
        {venues.length === 0 ? (
          <div
            role="status"
            className="mt-8 rounded-2xl bg-white border border-[#E2E8F0] p-10 text-center shadow-xs"
          >
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF6FC] text-[#1E7EB0]">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M15 15L19 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="mt-4 text-[17px] font-bold text-[#0F172A]">
              Chưa có cơ sở khớp đúng bộ lọc hiện tại
            </h3>
            <p className="mt-1.5 text-[14px] text-[#475569] max-w-[420px] mx-auto">
              Hãy thử đổi khu vực, mở rộng khung giờ hoặc xem toàn bộ cơ sở đang có lịch trống hôm nay.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex h-[44px] items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white cursor-pointer transition-colors"
            >
              Xem tất cả cơ sở
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <VenueCard
                key={venue.id}
                venue={venue}
                isFavorite={favorites.includes(venue.id)}
                onToggleFavorite={handleToggleFavorite}
                onBookSlot={onBookSlot}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
