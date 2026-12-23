"use client";

import Image from "next/image";
import clsx from "clsx";
import { FeaturedVenue } from "../landing-data";

interface VenueCardProps {
  venue: FeaturedVenue;
  isFavorite: boolean;
  onToggleFavorite: (venueId: string) => void;
  onBookSlot: (venueId: string, slotStart?: string) => void;
}

export function VenueCard({
  venue,
  isFavorite,
  onToggleFavorite,
  onBookSlot,
}: VenueCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-sm hover:shadow-xl hover:shadow-[#0F172A]/[0.07] hover:-translate-y-1 transition-all duration-200">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAF6FC]">
        <Image
          src={venue.image}
          alt={venue.imageAlt}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />

        {venue.badge && (
          <span
            className={clsx(
              "absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm",
              venue.badge.tone === "hot"
                ? "bg-[#EB2F33] text-white"
                : "bg-white/95 backdrop-blur-sm text-[#1E7EB0]",
            )}
          >
            {venue.badge.tone === "instant" && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                aria-hidden="true"
              />
            )}
            {venue.badge.label}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleFavorite(venue.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Bỏ lưu ${venue.name}`
              : `Lưu ${venue.name} vào yêu thích`
          }
          className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/92 backdrop-blur-sm shadow-sm hover:scale-105 transition-transform cursor-pointer"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill={isFavorite ? "#EB2F33" : "none"}
            aria-hidden="true"
          >
            <path
              d="M10 17.2C9.7 17.2 9.4 17.1 9.2 16.9C4.7 13.1 2.2 10.4 2.2 7.1C2.2 4.6 4.1 2.8 6.4 2.8C7.9 2.8 9.2 3.5 10 4.7C10.8 3.5 12.1 2.8 13.6 2.8C15.9 2.8 17.8 4.6 17.8 7.1C17.8 10.4 15.3 13.1 10.8 16.9C10.6 17.1 10.3 17.2 10 17.2Z"
              stroke={isFavorite ? "#EB2F33" : "#475569"}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <span className="absolute bottom-3 left-3 rounded-lg bg-[#0F172A]/72 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-white">
          {venue.categoryLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[16px] font-bold leading-snug text-[#0F172A] group-hover:text-[#1E7EB0] transition-colors line-clamp-1">
            {venue.name}
          </h3>
          <div
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFFBEB] px-2 py-0.5 text-[12px] font-bold text-[#B45309]"
            aria-label={`Đánh giá ${venue.rating} trên 5 sao từ ${venue.reviewCount} lượt`}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="#F59E0B" aria-hidden="true">
              <path d="M8 1.5L10 5.6L14.5 6.2L11.2 9.4L12 13.9L8 11.7L4 13.9L4.8 9.4L1.5 6.2L6 5.6L8 1.5Z" />
            </svg>
            <span>{venue.rating.toFixed(1)}</span>
            <span className="font-medium text-[#64748B]">({venue.reviewCount})</span>
          </div>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#475569]">
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className="shrink-0 text-[#329DD2]"
            aria-hidden="true"
          >
            <path
              d="M8 14.2C8 14.2 13 10.2 13 6.3C13 3.5 10.8 1.5 8 1.5C5.2 1.5 3 3.5 3 6.3C3 10.2 8 14.2 8 14.2Z"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle cx="8" cy="6.2" r="1.8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="truncate">{venue.address}</span>
        </p>

        <div className="mt-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
            Giờ trống hôm nay
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {venue.quickSlots.map((slotStart) => (
              <button
                key={slotStart}
                type="button"
                onClick={() => onBookSlot(venue.id, slotStart)}
                className="rounded-full bg-[#EAF6FC] hover:bg-[#329DD2] px-3 py-1 text-[12px] font-bold text-[#1E7EB0] hover:text-white transition-colors cursor-pointer"
              >
                {slotStart}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#64748B]">Giá chỉ từ</span>
            <span className="text-[17px] font-extrabold text-[#0F172A]">
              {venue.priceFormatted}
            </span>
            <span className="text-[12px] font-medium text-[#64748B]"> / giờ</span>
          </div>

          <button
            type="button"
            onClick={() => onBookSlot(venue.id)}
            className="inline-flex h-[40px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white shadow-xs transition-colors cursor-pointer"
          >
            Đặt ngay
          </button>
        </div>
      </div>
    </article>
  );
}
