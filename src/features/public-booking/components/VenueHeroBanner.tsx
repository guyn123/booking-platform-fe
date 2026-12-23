import Link from 'next/link';
import { toShortTime } from '@/features/pricing-policy/utils/pricingHelpers';
import { PublicVenueDetailResponse } from '../types';
import {
  formatFullAddress,
  formatOpeningDayLabel,
  formatPriceRange,
} from '../utils/publicBookingHelpers';

interface VenueHeroBannerProps {
  venue: PublicVenueDetailResponse;
  todayDayOfWeek: number;
}

export function VenueHeroBanner({
  venue,
  todayDayOfWeek,
}: VenueHeroBannerProps) {
  const fullAddress = formatFullAddress(venue);
  const priceRangeText = formatPriceRange(
    venue.minPricePerHour,
    venue.maxPricePerHour,
  );
  const openingMap = new Map(
    venue.openingHours.map(item => [item.dayOfWeek, item]),
  );
  const todayHours = openingMap.get(todayDayOfWeek);

  const hasSports = venue.resourceTypes.some(t => t.category === 'THE_THAO');
  const hasStudy = venue.resourceTypes.some(t => t.category === 'HOC_TAP');

  return (
    <section
      className="relative overflow-hidden text-white"
      style={{
        background:
          'linear-gradient(135deg, #329DD2 0%, #248EC4 55%, #1A77AD 100%)',
      }}
    >
      {/* Soft ambient sky highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-80px] h-72 w-72 rounded-full bg-white/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[-60px] h-64 w-64 rounded-full bg-white/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-6 py-8 sm:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Đường dẫn" className="mb-4 text-[12.5px] text-white/85">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-white underline-offset-2 hover:underline">
                Trang chủ
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>{venue.city}</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-bold text-white">
              {venue.name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          {/* Left: Venue Identity & Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-bold text-[#1E7EB0] shadow-xs">
                <span
                  className="h-2 w-2 rounded-full bg-[#10B981]"
                  aria-hidden="true"
                />
                {todayHours
                  ? `Hôm nay mở ${toShortTime(todayHours.openTime)} – ${toShortTime(todayHours.closeTime)}`
                  : 'Hôm nay tạm nghỉ'}
              </span>
              {hasSports && (
                <span className="inline-flex rounded-full bg-white/18 px-3 py-1 text-[12px] font-bold text-white backdrop-blur-xs">
                  Sân thể thao
                </span>
              )}
              {hasStudy && (
                <span className="inline-flex rounded-full bg-white/18 px-3 py-1 text-[12px] font-bold text-white backdrop-blur-xs">
                  Phòng học nhóm
                </span>
              )}
              <span className="inline-flex rounded-full bg-[#EB2F33] px-3 py-1 text-[11.5px] font-bold text-white">
                Xem giờ trống trực tiếp
              </span>
            </div>

            <h1 className="text-[28px] sm:text-[36px] font-extrabold leading-[1.14] tracking-[-0.025em] text-white">
              {venue.name}
            </h1>

            {venue.description && (
              <p className="max-w-[660px] text-[14.5px] sm:text-[15px] leading-relaxed text-white/92">
                {venue.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13.5px] text-white/95">
              <span className="inline-flex items-start gap-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M8 14.2C8 14.2 13 10.2 13 6.2C13 3.44 10.76 1.2 8 1.2C5.24 1.2 3 3.44 3 6.2C3 10.2 8 14.2 8 14.2Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <circle cx="8" cy="6.2" r="1.8" stroke="currentColor" strokeWidth="1.6" />
                </svg>
                <span>{fullAddress}</span>
              </span>

              {venue.phone && (
                <a
                  href={`tel:${venue.phone}`}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 2.5H6L7.2 5.5L5.6 6.6C6.4 8.2 7.8 9.6 9.4 10.4L10.5 8.8L13.5 10V12.5C13.5 13.1 13 13.5 12.4 13.5C7.1 13.2 2.8 8.9 2.5 3.6C2.5 3 2.9 2.5 3.5 2.5Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{venue.phone}</span>
                </a>
              )}

              {venue.contactEmail && (
                <a
                  href={`mailto:${venue.contactEmail}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span>{venue.contactEmail}</span>
                </a>
              )}
            </div>
          </div>

          {/* Right: Price & 7-Day Opening Hours Card */}
          <div className="rounded-2xl bg-white text-[#0F172A] border border-white/60 shadow-lg p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                  Mức giá tham khảo
                </p>
                <p className="mt-0.5 text-[19px] font-extrabold text-[#0F172A]">
                  {priceRangeText}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#EAF6FC] px-2.5 py-1 text-[11.5px] font-bold text-[#1E7EB0]">
                {venue.resources.length} sân/phòng
              </span>
            </div>

            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
                Giờ mở cửa trong tuần
              </p>
              <dl className="grid grid-cols-1 gap-1.5 text-[12.5px]">
                {[1, 2, 3, 4, 5, 6, 7].map(day => {
                  const row = openingMap.get(day);
                  const isToday = day === todayDayOfWeek;
                  return (
                    <div
                      key={day}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1 ${
                        isToday
                          ? 'bg-[#EAF6FC] font-bold text-[#1E7EB0]'
                          : 'text-[#475569]'
                      }`}
                    >
                      <dt className="flex items-center gap-1.5">
                        <span>{formatOpeningDayLabel(day)}</span>
                        {isToday && (
                          <span className="rounded-full bg-[#329DD2] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            Hôm nay
                          </span>
                        )}
                      </dt>
                      <dd className={row ? 'font-semibold' : 'text-[#94A3B8]'}>
                        {row
                          ? `${toShortTime(row.openTime)} – ${toShortTime(row.closeTime)}`
                          : 'Nghỉ'}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
