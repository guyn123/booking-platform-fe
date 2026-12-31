'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import BookingBrandMark from '@/components/common/BookingBrandMark';
import Config from '@/config';
import {
  AuthSessionBootstrap,
  useAuthLogout,
} from '@/features/auth/components/AuthSessionBootstrap';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';

function getInitials(fullName?: string): string {
  if (!fullName) return 'DC';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export default function AuthRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const user = useUserStore(state => state.user);
  const { handleLogout, isLoggingOut } = useAuthLogout();

  const isSuperAdmin = user?.role === EAccountRole.SUPER_ADMIN;
  const canAccessDashboard =
    user?.role === EAccountRole.OWNER || user?.role === EAccountRole.STAFF;

  const navItems = isSuperAdmin
    ? [
        { href: Config.PATHNAME.ADMIN, label: 'Quản trị hệ thống' },
        { href: '/tim-san', label: 'Tìm sân & phòng' },
        { href: Config.PATHNAME.MY_BOOKINGS, label: 'Lịch của tôi' },
      ]
    : canAccessDashboard
      ? [
          { href: Config.PATHNAME.DASHBOARD, label: 'Quản lý cơ sở' },
          { href: Config.PATHNAME.MY_BOOKINGS, label: 'Lịch của tôi' },
          { href: '/tim-san', label: 'Tìm sân & phòng' },
        ]
      : [
          { href: Config.PATHNAME.MY_BOOKINGS, label: 'Lịch của tôi' },
          { href: '/tim-san', label: 'Tìm sân & phòng' },
          { href: Config.PATHNAME.ONBOARDING, label: 'Mở trang đặt lịch' },
        ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <AuthSessionBootstrap />

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs">
        <div className="max-w-[1240px] mx-auto h-[68px] px-5 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 lg:gap-8">
            <BookingBrandMark tone="dark" />
            {user && (
              <nav
                aria-label="Điều hướng tài khoản"
                className="hidden md:flex items-center gap-1.5"
              >
                {navItems.map(item => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={clsx(
                        'rounded-xl px-3.5 py-2 text-[14px] font-semibold transition-colors',
                        isActive
                          ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                          : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2.5 pr-1">
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF6FC] border border-[#329DD2]/25 text-[12px] font-extrabold text-[#1E7EB0]"
                  aria-hidden="true"
                >
                  {getInitials(user.fullName)}
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-[13.5px] font-bold text-[#0F172A]">
                    {user.fullName}
                  </span>
                  <span className="text-[12px] text-[#64748B]">
                    {user.email} · {ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex h-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] px-3.5 text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
              >
                {isLoggingOut ? 'Đang thoát...' : 'Đăng xuất'}
              </button>
            </div>
          )}
        </div>

        {user && (
          <nav
            aria-label="Điều hướng tài khoản trên di động"
            className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-2 flex items-center gap-2 overflow-x-auto"
          >
            {navItems.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={clsx(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors',
                    isActive
                      ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                      : 'text-[#475569] hover:bg-[#F1F5F9]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
