'use client';

import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { PublicVenueCardResponse } from '../types';
import {
  formatShortTime,
  formatVenueLocationLine,
  formatVndPrice,
  resolveVenueCardCover,
} from '../utils/discoveryHelpers';

interface PublicVenueCardProps {
  venue: PublicVenueCardResponse;
  selectedDate: string;
}

export function PublicVenueCard({ venue, selectedDate }: PublicVenueCardProps) {
  const cover = resolveVenueCardCover(venue);
  const locationLine = formatVenueLocationLine(venue);
  const venueHref = selectedDate
    ? `/${encodeURIComponent(venue.slug)}?date=${encodeURIComponent(selectedDate)}`
    : `/${encodeURIComponent(venue.slug)}`;

  const primaryTypeLabel =
    venue.resourceTypeNames.length > 0
      ? venue.resourceTypeNames.slice(0, 2).join(' · ')
      : 'Cơ sở đặt lịch';

  const statusBadge = (() => {
    if (venue.availableSlotCount > 0) {
      return {
        label: `Còn ${venue.availableSlotCount} khung giờ`,
        tone: 'available' as const,
      };
    }
    if (venue.activeResourceCount === 0) {
      return {
        label: 'Đang cập nhật sân',
        tone: 'updating' as const,
      };
    }
    if (!venue.openOnDate) {
      return {
        label: 'Đóng cửa ngày này',
        tone: 'closed' as const,
      };
    }
    return {
      label: 'Hết giờ trống',
      tone: 'closed' as const,
    };
  })();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:shadow-lg hover:shadow-[#0F172A]/[0.06] hover:border-[#329DD2]/60 hover:-translate-y-0.5 transition-all duration-200">
      <Link
        href={venueHref}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#EAF6FC]"
      >
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <span
          className={clsx(
            'absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-xs backdrop-blur-sm',
            statusBadge.tone === 'available' &&
              'bg-white/95 text-[#047857]',
            statusBadge.tone === 'updating' &&
              'bg-white/95 text-[#1E7EB0]',
            statusBadge.tone === 'closed' &&
              'bg-[#0F172A]/78 text-white',
          )}
        >
          {statusBadge.tone === 'available' && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
              aria-hidden="true"
            />
          )}
          {statusBadge.label}
        </span>

        {venue.imageCount > 0 && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0F172A]/72 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-white">
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="1.5"
                y="3"
                width="13"
                height="10"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="5.5" cy="6.5" r="1.1" fill="currentColor" />
              <path
                d="M2.5 11.5L6 8.3L8.8 10.7L11 8.8L13.5 11.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{venue.imageCount} ảnh</span>
          </span>
        )}

        <span className="absolute bottom-3 left-3 rounded-lg bg-[#0F172A]/75 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-white">
          {primaryTypeLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="text-[16px] font-extrabold leading-snug text-[#0F172A] group-hover:text-[#1E7EB0] transition-colors line-clamp-1">
            <Link href={venueHref}>{venue.name}</Link>
          </h3>
          {venue.activeResourceCount > 0 && (
            <span className="shrink-0 rounded-lg bg-[#F1F5F9] px-2 py-0.5 text-[11.5px] font-bold text-[#475569]">
              {venue.activeResourceCount} sân/phòng
            </span>
          )}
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
          <span className="truncate">{locationLine || venue.city}</span>
        </p>

        {venue.highlightTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {venue.highlightTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 text-[11.5px] font-semibold text-[#475569]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3.5 flex-1">
          {venue.quickSlots.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Giờ trống gần nhất
                </span>
                {venue.openTime && venue.closeTime && (
                  <span className="text-[11.5px] font-medium text-[#64748B]">
                    {formatShortTime(venue.openTime)} – {formatShortTime(venue.closeTime)}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {venue.quickSlots.map((slotStart) => (
                  <Link
                    key={slotStart}
                    href={venueHref}
                    className="rounded-full bg-[#EAF6FC] hover:bg-[#329DD2] px-3 py-1 text-[12px] font-bold text-[#1E7EB0] hover:text-white transition-colors"
                  >
                    {slotStart}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              {venue.openOnDate && venue.openTime && venue.closeTime
                ? `Mở cửa ${formatShortTime(venue.openTime)} – ${formatShortTime(venue.closeTime)}. Xem lịch các ngày khác trên trang cơ sở.`
                : 'Xem giờ mở cửa theo tuần và tình trạng sân trên trang chi tiết.'}
            </p>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium text-[#64748B]">
              {venue.minPricePerHour != null ? 'Giá chỉ từ' : 'Bảng giá'}
            </span>
            <span className="text-[17px] font-extrabold text-[#0F172A]">
              {formatVndPrice(venue.minPricePerHour)}
            </span>
            {venue.minPricePerHour != null && (
              <span className="text-[12px] font-medium text-[#64748B]"> / giờ</span>
            )}
          </div>

          <Link
            href={venueHref}
            className="inline-flex h-[40px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white shadow-xs transition-colors"
          >
            Xem lịch &amp; đặt
          </Link>
        </div>
      </div>
    </article>
  );
}
