'use client';

import Link from 'next/link';
import Config from '@/config';
import { useAuthLogout } from '@/features/auth/components/AuthSessionBootstrap';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';

export default function MyBookingsPage() {
  const user = useUserStore(state => state.user);
  const { handleLogout, isLoggingOut } = useAuthLogout();

  const canManageDashboard =
    user?.role === EAccountRole.OWNER ||
    user?.role === EAccountRole.STAFF ||
    user?.role === EAccountRole.SUPER_ADMIN;

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F8FAFC] px-5 sm:px-6 py-8 sm:py-10">
      <div className="max-w-[1120px] mx-auto space-y-6">
        {/* Account Greeting Header Card */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
                aria-hidden="true"
              />
              {user ? ROLE_LABELS[user.role] : 'Đang tải phiên'}
            </span>
            <h1 className="mt-3 text-[24px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
              Lịch đặt chỗ của tôi
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">
              {user
                ? `Xin chào ${user.fullName} (${user.email}). Toàn bộ lịch sân và phòng bạn đã giữ chỗ sẽ hiển thị tại đây.`
                : 'Đang kiểm tra phiên đăng nhập...'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={Config.PATHNAME.HOME}
              className="inline-flex h-[42px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] px-4 text-[13.5px] font-semibold text-[#0F172A] transition-colors"
            >
              Về trang chủ
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] px-4 text-[13.5px] font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
            </button>
          </div>
        </section>

        {/* Empty Bookings Discovery Card */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-8 sm:p-10 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF6FC] text-[#1E7EB0]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="3"
                y="4.5"
                width="18"
                height="16"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M3 9.5H21M8 2.5V6M16 2.5V6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="12" cy="14.5" r="2" fill="#EB2F33" />
            </svg>
          </div>
          <h2 className="mt-4 text-[18px] font-extrabold text-[#0F172A]">
            Bạn chưa có lượt đặt chỗ nào sắp tới
          </h2>
          <p className="mt-1.5 text-[14px] text-[#475569] max-w-[440px] mx-auto">
            Khám phá ngay các sân cầu lông, pickleball, bóng đá mini và phòng
            học nhóm đang có giờ trống hôm nay.
          </p>
          <div className="mt-6">
            <Link
              href="/#kham-pha"
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5"
            >
              <span>Tìm sân & đặt lịch ngay</span>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </section>

        {/* Partner / Dashboard Banner Card */}
        {user && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#166EA0] via-[#329DD2] to-[#4FB3E3] p-6 sm:p-8 text-white shadow-lg shadow-[#166EA0]/20 flex flex-wrap items-center justify-between gap-5">
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/12"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-[600px]">
              <span className="inline-flex rounded-full bg-white/18 border border-white/25 px-3 py-1 text-[11.5px] font-bold">
                {canManageDashboard ? 'Cổng đối tác ĐặtChỗ' : 'Dành cho chủ cơ sở'}
              </span>
              <h2 className="mt-3 text-[20px] sm:text-[22px] font-extrabold leading-snug">
                {canManageDashboard
                  ? 'Quản lý cơ sở & lịch mở cửa 7 ngày'
                  : 'Bạn đang vận hành sân thể thao hoặc phòng học nhóm?'}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/90">
                {canManageDashboard
                  ? 'Truy cập Dashboard đối tác để cập nhật thông tin cơ sở, trạng thái hiển thị và khung giờ hoạt động.'
                  : 'Khởi tạo tổ chức miễn phí và nhận đường dẫn đặt lịch trực tuyến /[slug] chỉ trong 2 bước ngắn.'}
              </p>
            </div>
            <Link
              href={
                canManageDashboard
                  ? Config.PATHNAME.DASHBOARD
                  : Config.PATHNAME.ONBOARDING
              }
              className="relative z-10 inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] px-5 text-[14px] font-bold shadow-sm transition-all hover:-translate-y-0.5 shrink-0"
            >
              <span>
                {canManageDashboard
                  ? 'Vào Dashboard quản lý'
                  : 'Mở trang đặt lịch miễn phí'}
              </span>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
