'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import Config from '@/config';
import { useTokenStore } from '@/stores/tokenStore';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';

interface PublicHeaderAuthActionsProps {
  tone?: 'dark' | 'light';
  compact?: boolean;
  onNavigate?: () => void;
}

/**
 * Hiển thị nút điều hướng tài khoản theo trạng thái đăng nhập (hydration-safe).
 */
export function PublicHeaderAuthActions({
  tone = 'dark',
  compact = false,
  onNavigate,
}: PublicHeaderAuthActionsProps) {
  const [mounted, setMounted] = useState(false);
  const accessToken = useTokenStore((state) => state.accessToken);
  const tokenRole = useTokenStore((state) => state.role);
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAuthenticated = mounted && Boolean(accessToken);
  const effectiveRole = user?.role ?? tokenRole;
  const isSuperAdmin = effectiveRole === EAccountRole.SUPER_ADMIN;
  const canManageDashboard =
    effectiveRole === EAccountRole.OWNER ||
    effectiveRole === EAccountRole.STAFF;

  const btnHeight = compact ? 'h-[40px]' : 'h-[42px]';

  if (isAuthenticated) {
    return (
      <>
        <Link
          href={Config.PATHNAME.MY_BOOKINGS}
          onClick={onNavigate}
          className={clsx(
            'inline-flex items-center justify-center rounded-xl px-4 text-[13.5px] font-semibold transition-colors',
            btnHeight,
            tone === 'light'
              ? 'text-white hover:bg-white/15'
              : 'text-[#0F172A] hover:bg-[#F1F5F9]',
          )}
        >
          Lịch của tôi
        </Link>
        {isSuperAdmin ? (
          <Link
            href={Config.PATHNAME.ADMIN}
            onClick={onNavigate}
            className={clsx(
              'inline-flex items-center justify-center rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors',
              btnHeight,
            )}
          >
            Quản trị hệ thống
          </Link>
        ) : canManageDashboard ? (
          <Link
            href={Config.PATHNAME.DASHBOARD}
            onClick={onNavigate}
            className={clsx(
              'inline-flex items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors',
              btnHeight,
            )}
          >
            Quản lý cơ sở
          </Link>
        ) : (
          <Link
            href="/tim-san"
            onClick={onNavigate}
            className={clsx(
              'inline-flex items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors',
              btnHeight,
            )}
          >
            Đặt sân ngay
          </Link>
        )}
      </>
    );
  }

  return (
    <>
      <Link
        href={Config.PATHNAME.LOGIN}
        onClick={onNavigate}
        className={clsx(
          'inline-flex items-center justify-center rounded-xl px-3.5 text-[13.5px] font-semibold transition-colors',
          btnHeight,
          tone === 'light'
            ? 'text-white hover:bg-white/15'
            : 'text-[#0F172A] hover:bg-[#F1F5F9]',
        )}
      >
        Đăng nhập
      </Link>
      <Link
        href={Config.PATHNAME.REGISTER}
        onClick={onNavigate}
        className={clsx(
          'inline-flex items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors',
          btnHeight,
        )}
      >
        Mở trang đặt lịch
      </Link>
    </>
  );
}
