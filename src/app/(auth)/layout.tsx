'use client';

import BookingBrandMark from '@/components/common/BookingBrandMark';
import {
  AuthSessionBootstrap,
  useAuthLogout,
} from '@/features/auth/components/AuthSessionBootstrap';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useUserStore } from '@/stores/userStore';

export default function AuthRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = useUserStore(state => state.user);
  const { handleLogout, isLoggingOut } = useAuthLogout();

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#14213D] flex flex-col">
      <AuthSessionBootstrap />
      <header className="bg-[#F4F8FB] border-b-2 border-[#14213D]">
        <div className="max-w-[1224px] mx-auto h-[64px] md:h-[70px] px-5 sm:px-6 flex items-center justify-between gap-4">
          <BookingBrandMark />
          {user && (
            <div className="flex items-center gap-3 text-[13px]">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="font-bold text-[#14213D]">{user.fullName}</span>
                <span className="text-[12px] text-[#4F5F75]">
                  {user.email} · {ROLE_LABELS[user.role]}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="border-2 border-[#14213D] bg-white px-3.5 py-1.5 font-semibold text-[#14213D] cursor-pointer hover:bg-[#EEF2F6] disabled:opacity-60"
              >
                {isLoggingOut ? 'Đang thoát...' : 'Đăng xuất'}
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
