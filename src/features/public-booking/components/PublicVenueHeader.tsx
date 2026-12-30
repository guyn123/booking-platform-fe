import Link from 'next/link';
import BookingBrandMark from '@/components/common/BookingBrandMark';
import { PublicHeaderAuthActions } from '@/features/auth/components/PublicHeaderAuthActions';

export function PublicVenueHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[66px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-6">
        <div className="flex items-center gap-4">
          <BookingBrandMark variant="commercial" tone="dark" />
          <span
            className="hidden sm:inline-block h-5 w-px bg-[#E2E8F0]"
            aria-hidden="true"
          />
          <Link
            href="/tim-san"
            className="hidden sm:inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#475569] hover:text-[#1E7EB0] transition-colors"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="7.2" cy="7.2" r="4.5" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="M10.8 10.8L14 14"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span>Tìm sân &amp; phòng</span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <PublicHeaderAuthActions tone="dark" compact />
        </div>
      </div>
    </header>
  );
}
