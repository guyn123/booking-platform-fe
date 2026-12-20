'use client';

import Link from 'next/link';
import { useAuthLogout } from '@/features/auth/components/AuthSessionBootstrap';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useUserStore } from '@/stores/userStore';

export default function MyBookingsPage() {
  const user = useUserStore(state => state.user);
  const { handleLogout, isLoggingOut } = useAuthLogout();

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F4F7FA] px-5 sm:px-6 py-10">
      <div className="max-w-[1100px] mx-auto">
        <div className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block border-2 border-[#14213D] bg-[#EEF2FF] px-2.5 py-0.5 text-[12px] font-bold text-[#2446D8]">
              {user ? ROLE_LABELS[user.role] : 'Đang tải phiên'}
            </span>
            <h1 className="mt-3 text-[24px] font-extrabold text-[#14213D]">
              Lịch đặt chỗ của tôi
            </h1>
            <p className="mt-1 text-[14px] text-[#4F5F75]">
              {user
                ? `Xin chào ${user.fullName} (${user.email}). Phiên đăng nhập đã được xác thực.`
                : 'Đang kiểm tra phiên đăng nhập...'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[44px] items-center justify-center border-2 border-[#14213D] bg-white px-5 text-[14px] font-semibold text-[#14213D] hover:bg-[#EEF2F6]"
            >
              Về trang chủ
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex h-[44px] items-center justify-center bg-[#14213D] px-5 text-[14px] font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
