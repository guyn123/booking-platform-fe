import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookingBrandMark from '@/components/common/BookingBrandMark';
import {
  fetchPublicVenueAvailabilityServer,
  fetchPublicVenueDetailServer,
} from '@/features/public-booking/api/publicVenueServerApi';
import { PublicVenueBookingClient } from '@/features/public-booking/components/PublicVenueBookingClient';
import { PublicVenueHeader } from '@/features/public-booking/components/PublicVenueHeader';
import { VenueHeroBanner } from '@/features/public-booking/components/VenueHeroBanner';
import { VenuePhotoGallery } from '@/features/venue-images/components/VenuePhotoGallery';
import { resolvePublicImageUrl } from '@/features/venue-images/utils/imageUrl';
import {
  formatFullAddress,
  formatPriceRange,
  getTodayIsoInTimezone,
} from '@/features/public-booking/utils/publicBookingHelpers';
import { PublicVenueDetailResponse } from '@/features/public-booking/types';
import { buildAbsoluteUrl, serializeJsonLd, SITE_NAME } from '@/lib/seo';

const SCHEMA_DAY_NAMES: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
  7: 'Sunday',
};

function buildVenueJsonLd(
  venue: PublicVenueDetailResponse,
): Record<string, unknown> {
  const hasSports = venue.resourceTypes.some(rt => rt.category === 'THE_THAO');
  const images = (venue.images ?? [])
    .slice(0, 6)
    .map(img => resolvePublicImageUrl(img.url))
    .filter(Boolean);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': hasSports ? 'SportsActivityLocation' : 'LocalBusiness',
    name: venue.name,
    url: buildAbsoluteUrl(`/${encodeURIComponent(venue.slug)}`),
    description:
      venue.description?.trim() ||
      `${venue.name} tại ${formatFullAddress(venue)} — đặt lịch trực tuyến trên ${SITE_NAME}.`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: venue.address,
      addressLocality: venue.ward || venue.district || venue.city,
      addressRegion: venue.city,
      addressCountry: 'VN',
    },
  };

  if (venue.phone) {
    schema.telephone = venue.phone;
  }
  if (images.length > 0) {
    schema.image = images;
  }
  if (venue.latitude !== null && venue.longitude !== null) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: venue.latitude,
      longitude: venue.longitude,
    };
  }
  if (venue.minPricePerHour !== null || venue.maxPricePerHour !== null) {
    schema.priceRange = formatPriceRange(
      venue.minPricePerHour,
      venue.maxPricePerHour,
    );
  }
  if (venue.openingHours && venue.openingHours.length > 0) {
    schema.openingHoursSpecification = venue.openingHours
      .filter(h => SCHEMA_DAY_NAMES[h.dayOfWeek])
      .map(h => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: SCHEMA_DAY_NAMES[h.dayOfWeek],
        opens: h.openTime.slice(0, 5),
        closes: h.closeTime.slice(0, 5),
      }));
  }

  return schema;
}

export const dynamic = 'force-dynamic';

interface PublicVenuePageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ date?: string | string[] }>;
}

function getIsoDayOfWeek(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const jsDay = dt.getUTCDay();
  return jsDay === 0 ? 7 : jsDay;
}

export async function generateMetadata({
  params,
}: PublicVenuePageProps): Promise<Metadata> {
  const { slug } = await params;
  const venueResult = await fetchPublicVenueDetailServer(slug);

  if (venueResult.status !== 'ok') {
    return {
      title: 'Trang đặt lịch cơ sở | ĐặtChỗ',
      description:
        'Xem lịch trống trực tiếp và đặt sân thể thao, phòng học nhóm nhanh chóng trên ĐặtChỗ.',
    };
  }

  const venue = venueResult.data;
  const fullAddress = formatFullAddress(venue);
  const priceText = formatPriceRange(
    venue.minPricePerHour,
    venue.maxPricePerHour,
  );
  const description =
    venue.description?.trim() ||
    `${venue.name} tại ${fullAddress}. Giá tham khảo ${priceText}. Xem giờ trống trực tiếp và giữ chỗ ngay trên ĐặtChỗ.`;

  const coverImage = venue.images?.[0]
    ? resolvePublicImageUrl(venue.images[0].url)
    : undefined;

  const canonicalUrl = buildAbsoluteUrl(`/${encodeURIComponent(venue.slug)}`);

  return {
    title: `${venue.name} — Đặt lịch trực tuyến`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${venue.name} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'vi_VN',
      ...(coverImage
        ? { images: [{ url: coverImage, alt: venue.name }] }
        : {}),
    },
    twitter: {
      card: coverImage ? 'summary_large_image' : 'summary',
      title: `${venue.name} | ${SITE_NAME}`,
      description,
      ...(coverImage ? { images: [coverImage] } : {}),
    },
  };
}

export default async function PublicVenuePage({
  params,
  searchParams,
}: PublicVenuePageProps) {
  const { slug } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const rawDateParam = Array.isArray(resolvedSearchParams?.date)
    ? resolvedSearchParams?.date[0]
    : resolvedSearchParams?.date;
  const venueResult = await fetchPublicVenueDetailServer(slug);

  if (venueResult.status === 'not_found') {
    notFound();
  }

  if (venueResult.status === 'error') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <PublicVenueHeader />
        <main className="flex-1 mx-auto w-full max-w-[720px] px-5 sm:px-6 py-16">
          <div
            role="alert"
            className="rounded-2xl bg-white border border-[#FECACA] shadow-sm p-6 sm:p-8 text-center"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#B91C1C]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M12 7.5V13M12 16.5H12.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <h1 className="mt-4 text-[21px] font-extrabold text-[#0F172A]">
              Tạm thời không thể tải trang cơ sở
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
              {venueResult.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/${encodeURIComponent(slug)}`}
                className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white transition-colors"
              >
                Thử tải lại
              </Link>
              <Link
                href="/"
                className="inline-flex h-[42px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-5 text-[14px] font-semibold text-[#0F172A] transition-colors"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const venue = venueResult.data;
  const initialDate =
    rawDateParam && /^\d{4}-\d{2}-\d{2}$/.test(rawDateParam)
      ? rawDateParam
      : getTodayIsoInTimezone(venue.timezone);
  const todayDayOfWeek = getIsoDayOfWeek(initialDate);
  const availabilityResult = await fetchPublicVenueAvailabilityServer(
    venue.slug,
    initialDate,
  );

  const initialAvailability =
    availabilityResult.status === 'ok' ? availabilityResult.data : null;
  const initialAvailabilityError =
    availabilityResult.status === 'error' ? availabilityResult.message : null;

  const venueJsonLd = buildVenueJsonLd(venue);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(venueJsonLd) }}
      />
      <PublicVenueHeader />

      <VenueHeroBanner venue={venue} todayDayOfWeek={todayDayOfWeek} />

      {venue.images && venue.images.length > 0 && (
        <VenuePhotoGallery venueName={venue.name} images={venue.images} />
      )}

      <div className="flex-1">
        <PublicVenueBookingClient
          venue={venue}
          initialDate={initialDate}
          initialAvailability={initialAvailability}
          initialAvailabilityError={initialAvailabilityError}
        />
      </div>

      <footer className="border-t border-[#E2E8F0] bg-white px-5 sm:px-6 py-8">
        <div className="mx-auto max-w-[1240px] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookingBrandMark variant="commercial" tone="dark" />
            <span className="text-[12.5px] text-[#64748B]">
              · Đặt lịch sân thể thao &amp; phòng học nhóm trực tuyến
            </span>
          </div>
          <div className="flex items-center gap-5 text-[13px] font-semibold text-[#475569]">
            <Link href="/" className="hover:text-[#1E7EB0] transition-colors">
              Trang chủ
            </Link>
            <Link href="/login" className="hover:text-[#1E7EB0] transition-colors">
              Đăng nhập
            </Link>
            <Link href="/register" className="hover:text-[#1E7EB0] transition-colors">
              Mở trang đặt lịch
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
