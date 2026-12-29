import Link from 'next/link';
import { PublicVenueHeader } from '@/features/public-booking/components/PublicVenueHeader';

export default function ManageBookingNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicVenueHeader />
      <main className="flex-1 mx-auto w-full max-w-[680px] px-5 sm:px-6 py-16 flex items-center">
        <div className="w-full rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-7 sm:p-10 text-center">
          <span className="inline-flex rounded-full bg-[#EAF6FC] px-3.5 py-1 text-[12px] font-bold text-[#1E7EB0]">
            404 · Không tìm thấy đơn đặt chỗ
          </span>
          <h1 className="mt-4 text-[24px] sm:text-[26px] font-extrabold text-[#0F172A]">
            Đường dẫn quản lý đơn không hợp lệ
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#475569]">
            Vui lòng kiểm tra lại đường dẫn trong email xác nhận hoặc liên hệ trực tiếp chủ cơ sở để tra cứu theo mã đơn.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white shadow-xs transition-colors"
            >
              Về trang chủ ĐặtChỗ
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
