import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookingBrandMark from '@/components/common/BookingBrandMark';
import { fetchPublicBookingByManageTokenServer } from '@/features/public-booking/api/publicVenueServerApi';
import { ManageBookingClient } from '@/features/public-booking/components/ManageBookingClient';
import { PublicVenueHeader } from '@/features/public-booking/components/PublicVenueHeader';

export const dynamic = 'force-dynamic';

interface ManageBookingPageProps {
  params: Promise<{ manageToken: string }>;
}

export async function generateMetadata({
  params,
}: ManageBookingPageProps): Promise<Metadata> {
  const { manageToken } = await params;
  const result = await fetchPublicBookingByManageTokenServer(manageToken);

  if (result.status !== 'ok') {
    return {
      title: 'Quản lý đơn đặt chỗ | ĐặtChỗ',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Đơn đặt ${result.data.code} — ${result.data.venueName} | ĐặtChỗ`,
    description: `Xem mã QR check-in và quản lý đơn đặt chỗ ${result.data.code} tại ${result.data.venueName}.`,
    robots: { index: false, follow: false },
  };
}

export default async function ManageBookingPage({
  params,
}: ManageBookingPageProps) {
  const { manageToken } = await params;
  const result = await fetchPublicBookingByManageTokenServer(manageToken);

  if (result.status === 'not_found') {
    notFound();
  }

  if (result.status === 'error') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <PublicVenueHeader />
        <main className="flex-1 mx-auto w-full max-w-[680px] px-5 sm:px-6 py-16">
          <div
            role="alert"
            className="rounded-2xl bg-white border border-[#FECACA] shadow-sm p-6 sm:p-8 text-center"
          >
            <h1 className="text-[20px] font-extrabold text-[#0F172A]">
              Tạm thời không thể tải thông tin đơn đặt chỗ
            </h1>
            <p className="mt-2 text-[14px] text-[#475569]">{result.message}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/don-dat/${encodeURIComponent(manageToken)}`}
                className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white"
              >
                Thử tải lại
              </Link>
              <Link
                href="/"
                className="inline-flex h-[42px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-5 text-[14px] font-semibold text-[#0F172A]"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicVenueHeader />
      <div className="flex-1">
        <ManageBookingClient
          initialBooking={result.data}
          manageToken={manageToken}
        />
      </div>
      <footer className="border-t border-[#E2E8F0] bg-white px-5 sm:px-6 py-8">
        <div className="mx-auto max-w-[1240px] flex flex-wrap items-center justify-between gap-4">
          <BookingBrandMark variant="commercial" tone="dark" />
          <div className="flex items-center gap-5 text-[13px] font-semibold text-[#475569]">
            <Link href="/" className="hover:text-[#1E7EB0] transition-colors">
              Trang chủ
            </Link>
            <Link
              href={`/${result.data.venueSlug}`}
              className="hover:text-[#1E7EB0] transition-colors"
            >
              Đặt thêm khung giờ
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
