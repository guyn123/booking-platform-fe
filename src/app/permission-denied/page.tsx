import Link from 'next/link';
import BookingBrandMark from '@/components/common/BookingBrandMark';

export default async function PermissionDenied() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1240px] mx-auto h-[68px] px-5 sm:px-6 flex items-center justify-between">
          <BookingBrandMark tone="dark" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-8 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#B91C1C]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="10" width="16" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </div>
          <h1 className="mt-5 text-[22px] font-extrabold text-[#0F172A]">
            Bạn không có quyền truy cập trang này
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
            Tài khoản hiện tại không đủ quyền hạn để xem nội dung này. Vui lòng
            quay lại trang chủ hoặc đăng nhập bằng tài khoản phù hợp.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white shadow-xs transition-colors"
            >
              Về trang chủ
            </Link>
            <Link
              href="/login"
              className="inline-flex h-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-5 text-[14px] font-semibold text-[#0F172A] transition-colors"
            >
              Đăng nhập lại
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
