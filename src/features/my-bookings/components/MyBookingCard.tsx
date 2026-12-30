'use client';

import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { PaymentStatusBadge } from '@/features/payment/components/PaymentStatusBadge';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import { BookingStatus } from '@/features/public-booking/types';
import {
  formatInstantVietnam,
  formatIsoDateVietnamese,
} from '@/features/public-booking/utils/publicBookingHelpers';
import { resolvePublicImageUrl } from '@/features/venue-images/utils/imageUrl';
import { CustomerBookingItem } from '../types';

interface MyBookingCardProps {
  item: CustomerBookingItem;
  onOpenDetail: (bookingId: string, openCancel?: boolean) => void;
}

function getBookingStatusMeta(status: BookingStatus): {
  label: string;
  classes: string;
  dotClass: string;
} {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Đã xác nhận',
        classes: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
        dotClass: 'bg-[#10B981]',
      };
    case 'COMPLETED':
      return {
        label: 'Đã hoàn tất',
        classes: 'bg-[#EAF6FC] text-[#1E7EB0] border-[#BAE6FD]',
        dotClass: 'bg-[#329DD2]',
      };
    case 'CANCELLED':
      return {
        label: 'Đã hủy',
        classes: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
        dotClass: 'bg-[#DC2626]',
      };
    case 'NO_SHOW':
      return {
        label: 'Không đến sân',
        classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        dotClass: 'bg-[#F59E0B]',
      };
    case 'HELD':
      return {
        label: 'Đang giữ chỗ',
        classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        dotClass: 'bg-[#F59E0B]',
      };
    default:
      return {
        label: 'Hết hạn',
        classes: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
        dotClass: 'bg-[#94A3B8]',
      };
  }
}

function resolveThumbImage(item: CustomerBookingItem): string {
  if (item.venueCoverImageUrl) {
    return resolvePublicImageUrl(item.venueCoverImageUrl);
  }
  const typeLower = (item.resourceTypeName || '').toLowerCase();
  if (typeLower.includes('học') || typeLower.includes('phòng')) {
    return '/img/landing/venue-study-room.svg';
  }
  if (typeLower.includes('bóng đá')) {
    return '/img/landing/venue-football.svg';
  }
  if (typeLower.includes('pickleball')) {
    return '/img/landing/venue-pickleball.svg';
  }
  if (typeLower.includes('tennis')) {
    return '/img/landing/venue-tennis.svg';
  }
  return '/img/landing/venue-badminton.svg';
}

export function MyBookingCard({ item, onOpenDetail }: MyBookingCardProps) {
  const statusMeta = getBookingStatusMeta(item.status);
  const coverSrc = resolveThumbImage(item);
  const venueHref = `/${encodeURIComponent(item.venueSlug)}`;

  return (
    <article className="overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-xs hover:border-[#329DD2]/60 hover:shadow-md transition-all">
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-0">
        {/* Left Thumbnail */}
        <Link
          href={venueHref}
          className="relative block aspect-[16/9] md:aspect-auto md:min-h-[190px] w-full bg-[#EAF6FC] overflow-hidden"
        >
          <Image
            src={coverSrc}
            alt={`Cơ sở ${item.venueName}`}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 200px"
            className="object-cover"
          />
          <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#0F172A]/78 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-white">
            #{item.code}
          </span>
        </Link>

        {/* Right Details */}
        <div className="p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            {/* Badges & Venue */}
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold',
                      statusMeta.classes,
                    )}
                  >
                    <span
                      className={clsx('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)}
                      aria-hidden="true"
                    />
                    {statusMeta.label}
                  </span>
                  <PaymentStatusBadge status={item.paymentStatus} compact />
                </div>

                <h3 className="mt-2 text-[17px] font-extrabold text-[#0F172A] leading-snug">
                  <Link
                    href={venueHref}
                    className="hover:text-[#1E7EB0] transition-colors"
                  >
                    {item.venueName}
                  </Link>
                </h3>
                <p className="mt-0.5 text-[13px] font-semibold text-[#1E7EB0]">
                  {item.resourceName}
                  {item.resourceTypeName ? ` · ${item.resourceTypeName}` : ''}
                </p>
              </div>

              {/* Price Summary */}
              <div className="text-left sm:text-right shrink-0">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Tổng tiền
                </span>
                <span className="text-[18px] font-extrabold text-[#0F172A]">
                  {formatVnd(item.priceTotal)}
                </span>
                {item.netPaid > 0 && (
                  <span className="block text-[12px] font-semibold text-[#059669]">
                    Đã trả: {formatVnd(item.netPaid)}
                  </span>
                )}
                {item.remainingAmount > 0 && item.status !== 'CANCELLED' && (
                  <span className="block text-[12px] font-semibold text-[#64748B]">
                    Còn lại: {formatVnd(item.remainingAmount)}
                  </span>
                )}
              </div>
            </div>

            {/* Time & Address Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5 text-[13px]">
              <div className="flex items-center gap-2 text-[#0F172A]">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="shrink-0 text-[#329DD2]"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M8 4.8V8.2L10.3 9.7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>
                  <strong className="font-extrabold">
                    {toShortTime(item.startTime)} – {toShortTime(item.endTime)}
                  </strong>{' '}
                  · {formatIsoDateVietnamese(item.date)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[#475569] min-w-0">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="shrink-0 text-[#329DD2]"
                  aria-hidden="true"
                >
                  <path
                    d="M8 14.2C8 14.2 13 10.2 13 6.3C13 3.5 10.8 1.5 8 1.5C5.2 1.5 3 3.5 3 6.3C3 10.2 8 14.2 8 14.2Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle cx="8" cy="6.2" r="1.7" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span className="truncate">{item.venueAddress}</span>
              </div>
            </div>

            {/* Policy / Lifecycle Hint */}
            {item.status === 'CONFIRMED' && (
              <p className="text-[12.5px] text-[#475569]">
                {item.checkedInAt
                  ? `Đã check-in tại sân lúc ${formatInstantVietnam(item.checkedInAt, item.timezone)}.`
                  : item.canCancel
                    ? `Hủy miễn phí trước ${formatInstantVietnam(item.freeCancelDeadline, item.timezone)}.`
                    : `Đã qua hạn tự hủy miễn phí (${formatInstantVietnam(item.freeCancelDeadline, item.timezone)}).`}
              </p>
            )}
            {item.status === 'CANCELLED' && item.cancelledAt && (
              <p className="text-[12.5px] text-[#B91C1C]">
                Đã hủy lúc {formatInstantVietnam(item.cancelledAt, item.timezone)}
                {item.cancelReason ? ` · Lý do: ${item.cancelReason}` : ''}
              </p>
            )}
          </div>

          {/* Actions Row */}
          <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(item.id, false)}
                className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white shadow-xs transition-colors cursor-pointer"
              >
                <span>
                  {item.status === 'CONFIRMED' || item.status === 'COMPLETED'
                    ? 'Xem vé & mã QR'
                    : 'Xem chi tiết'}
                </span>
              </button>

              <Link
                href={venueHref}
                className="inline-flex h-[38px] items-center justify-center rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] hover:border-[#329DD2] px-4 text-[13px] font-bold text-[#0F172A] transition-colors"
              >
                Đặt lại cơ sở này
              </Link>
            </div>

            {item.canCancel && (
              <button
                type="button"
                onClick={() => onOpenDetail(item.id, true)}
                className="inline-flex h-[38px] items-center justify-center rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3.5 text-[13px] font-bold text-[#B91C1C] transition-colors cursor-pointer"
              >
                Hủy đơn
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
