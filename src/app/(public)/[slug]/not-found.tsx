import Link from 'next/link';
import { PublicVenueHeader } from '@/features/public-booking/components/PublicVenueHeader';

export default function PublicVenueNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicVenueHeader />
      <main className="flex-1 mx-auto w-full max-w-[680px] px-5 sm:px-6 py-16 flex items-center">
        <div className="w-full rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-7 sm:p-10 text-center">
          <span className="inline-flex rounded-full bg-[#EAF6FC] px-3.5 py-1 text-[12px] font-bold text-[#1E7EB0]">
            404 · Không tìm thấy cơ sở
          </span>
          <h1 className="mt-4 text-[24px] sm:text-[28px] font-extrabold text-[#0F172A]">
            Trang đặt lịch này không tồn tại hoặc đang tạm ẩn
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#475569]">
            Đường dẫn cơ sở bạn truy cập có thể đã thay đổi, chưa kích hoạt hoặc đã ngừng nhận đặt lịch.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white shadow-xs transition-colors"
            >
              Khám phá cơ sở khác
            </Link>
            <Link
              href="/register"
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[14px] font-bold text-white shadow-xs transition-colors"
            >
              Tạo trang đặt lịch cho cơ sở của bạn
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
