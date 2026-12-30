'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import Config from '@/config';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { myBookingApi } from '../api/myBookingApi';
import {
  CustomerBookingListResponse,
  MyBookingTab,
} from '../types';
import { MyBookingCard } from './MyBookingCard';
import { MyBookingDetailModal } from './MyBookingDetailModal';

const TABS: Array<{ id: MyBookingTab; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'upcoming', label: 'Sắp tới' },
  { id: 'past', label: 'Lịch sử' },
  { id: 'cancelled', label: 'Đã hủy' },
];

const PAGE_SIZE = 10;

export function MyBookingsClient() {
  const user = useUserStore((state) => state.user);

  const [tab, setTab] = useState<MyBookingTab>('all');
  const [keywordInput, setKeywordInput] = useState<string>('');
  const [activeKeyword, setActiveKeyword] = useState<string>('');
  const [page, setPage] = useState<number>(0);

  const [listData, setListData] = useState<CustomerBookingListResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [modalBookingId, setModalBookingId] = useState<string | null>(null);
  const [modalOpenCancel, setModalOpenCancel] = useState<boolean>(false);

  const requestSeqRef = useRef<number>(0);

  const canManageDashboard =
    user?.role === EAccountRole.OWNER ||
    user?.role === EAccountRole.STAFF ||
    user?.role === EAccountRole.SUPER_ADMIN;

  const loadBookings = useCallback(
    async (nextTab: MyBookingTab, nextQ: string, nextPage: number) => {
      const seq = ++requestSeqRef.current;
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await myBookingApi.list({
          tab: nextTab,
          q: nextQ,
          page: nextPage,
          size: PAGE_SIZE,
        });
        if (seq !== requestSeqRef.current) return;
        setListData(res);
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh sách lịch đặt chỗ lúc này.',
        );
      } finally {
        if (seq === requestSeqRef.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    void loadBookings(tab, activeKeyword, page);
  }, [tab, activeKeyword, page, loadBookings]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(0);
    setActiveKeyword(keywordInput.trim());
  };

  const handleClearSearch = () => {
    setKeywordInput('');
    setActiveKeyword('');
    setPage(0);
  };

  const handleOpenDetail = (bookingId: string, openCancel = false) => {
    setModalBookingId(bookingId);
    setModalOpenCancel(openCancel);
  };

  const counts = listData?.counts ?? {
    all: 0,
    upcoming: 0,
    past: 0,
    cancelled: 0,
  };
  const items = listData?.items ?? [];
  const totalPages = listData?.totalPages ?? 0;

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F8FAFC] px-5 sm:px-6 py-7 sm:py-9">
      <div className="max-w-[1160px] mx-auto space-y-6">
        {/* Account Greeting & Primary CTA Header */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
                aria-hidden="true"
              />
              {user ? ROLE_LABELS[user.role] : 'Tài khoản khách hàng'}
            </span>
            <h1 className="mt-2.5 text-[24px] sm:text-[28px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
              Lịch đặt chỗ của tôi
            </h1>
            <p className="mt-1 text-[14px] text-[#475569]">
              {user
                ? `Xin chào ${user.fullName}. Theo dõi vé QR check-in, trạng thái cọc/thanh toán và quản lý hủy hoặc đặt lại sân.`
                : 'Theo dõi vé QR check-in và lịch sử đặt sân của bạn.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/tim-san"
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[14px] font-bold text-white shadow-sm shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5"
            >
              <span>Tìm sân &amp; đặt lịch mới</span>
            </Link>

            {canManageDashboard && (
              <Link
                href={Config.PATHNAME.DASHBOARD}
                className="inline-flex h-[44px] items-center justify-center rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-bold text-[#0F172A] transition-colors"
              >
                Dashboard cơ sở
              </Link>
            )}
          </div>
        </section>

        {/* Compact KPI Summary Cards */}
        <section
          aria-label="Thống kê lịch đặt chỗ"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {[
            {
              label: 'Sắp tới',
              value: counts.upcoming,
              tone: 'text-[#059669]',
              bg: 'bg-[#ECFDF5]',
            },
            {
              label: 'Đã hoàn tất / Lịch sử',
              value: counts.past,
              tone: 'text-[#1E7EB0]',
              bg: 'bg-[#EAF6FC]',
            },
            {
              label: 'Đã hủy',
              value: counts.cancelled,
              tone: 'text-[#B91C1C]',
              bg: 'bg-[#FEF2F2]',
            },
            {
              label: 'Tổng lượt đặt',
              value: counts.all,
              tone: 'text-[#0F172A]',
              bg: 'bg-[#F1F5F9]',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white border border-[#E2E8F0] px-4 py-3.5 flex items-center justify-between gap-2 shadow-xs"
            >
              <span className="text-[12.5px] font-semibold text-[#475569]">
                {stat.label}
              </span>
              <span
                className={clsx(
                  'inline-flex min-w-[36px] h-[32px] items-center justify-center rounded-xl px-2.5 text-[15px] font-extrabold',
                  stat.bg,
                  stat.tone,
                )}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </section>

        {/* Tabs & Search Bar */}
        <section className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div
            role="tablist"
            aria-label="Lọc theo trạng thái đơn đặt"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          >
            {TABS.map((t) => {
              const active = tab === t.id;
              const badgeCount = counts[t.id];
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(t.id);
                    setPage(0);
                  }}
                  className={clsx(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-bold transition-colors cursor-pointer border',
                    active
                      ? 'bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0]'
                      : 'bg-white border-transparent text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]',
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={clsx(
                      'rounded-full px-1.5 py-0.5 text-[11px] font-extrabold',
                      active
                        ? 'bg-[#329DD2] text-white'
                        : 'bg-[#F1F5F9] text-[#64748B]',
                    )}
                  >
                    {badgeCount}
                  </span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 w-full md:w-auto"
          >
            <div className="relative flex-1 md:w-[280px]">
              <label htmlFor="my-bookings-search" className="sr-only">
                Tìm theo mã vé, tên cơ sở hoặc sân
              </label>
              <input
                id="my-bookings-search"
                type="search"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="Tìm mã vé, tên sân, địa chỉ..."
                className="w-full h-[40px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 text-[13.5px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#329DD2] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer shrink-0 transition-colors"
            >
              Tìm
            </button>
            {activeKeyword && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="h-[40px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-3 text-[12.5px] font-bold text-[#64748B] cursor-pointer shrink-0"
              >
                Xóa
              </button>
            )}
          </form>
        </section>

        {/* Error Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-[14px] font-semibold text-[#B91C1C]">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={() => void loadBookings(tab, activeKeyword, page)}
              className="h-[38px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-4 text-[13px] font-bold text-white cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div
            role="status"
            aria-busy="true"
            aria-label="Đang tải danh sách lịch đặt chỗ"
            className="space-y-4"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-5 grid grid-cols-1 md:grid-cols-[180px_1fr] gap-5 animate-pulse"
              >
                <div className="h-[140px] rounded-xl bg-[#E2E8F0]" />
                <div className="space-y-3">
                  <div className="h-5 w-1/3 rounded bg-[#E2E8F0]" />
                  <div className="h-6 w-2/3 rounded bg-[#E2E8F0]" />
                  <div className="h-10 w-full rounded-xl bg-[#F1F5F9]" />
                  <div className="h-9 w-1/2 rounded-xl bg-[#F1F5F9]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !errorMessage && items.length === 0 && (
          <section
            role="status"
            className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-8 sm:p-10 text-center"
          >
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF6FC] text-[#1E7EB0]">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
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
              {activeKeyword
                ? `Không tìm thấy đơn khớp với "${activeKeyword}"`
                : tab === 'upcoming'
                  ? 'Bạn chưa có lịch đặt nào sắp tới'
                  : tab === 'cancelled'
                    ? 'Bạn chưa có đơn nào bị hủy'
                    : tab === 'past'
                      ? 'Chưa có lịch sử đơn đã hoàn tất'
                      : 'Bạn chưa có lượt đặt chỗ nào'}
            </h2>
            <p className="mt-1.5 text-[14px] text-[#475569] max-w-[440px] mx-auto">
              {activeKeyword
                ? 'Hãy thử tìm bằng mã đơn khác hoặc xóa bộ lọc từ khóa hiện tại.'
                : 'Khám phá ngay các sân cầu lông, pickleball, bóng đá mini và phòng học nhóm đang có giờ trống hôm nay.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {activeKeyword ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[14px] font-bold text-white cursor-pointer"
                >
                  Xóa từ khóa tìm kiếm
                </button>
              ) : (
                <Link
                  href="/tim-san"
                  className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5"
                >
                  <span>Tìm sân &amp; đặt lịch ngay</span>
                </Link>
              )}
            </div>
          </section>
        )}

        {/* Booking Cards List */}
        {!isLoading && items.length > 0 && (
          <div className="space-y-4">
            {items.map((item) => (
              <MyBookingCard
                key={item.id}
                item={item}
                onOpenDetail={handleOpenDetail}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <nav
            aria-label="Phân trang lịch đặt chỗ"
            className="flex items-center justify-center gap-2 pt-2"
          >
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="h-[38px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-bold text-[#0F172A] hover:border-[#329DD2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              Trang trước
            </button>
            <span className="px-3 text-[13px] font-bold text-[#475569]">
              Trang {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="h-[38px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-bold text-[#0F172A] hover:border-[#329DD2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              Trang sau
            </button>
          </nav>
        )}

        {/* Partner Onboarding Banner for Customers */}
        {user && !canManageDashboard && (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#166EA0] via-[#329DD2] to-[#4FB3E3] p-6 sm:p-7 text-white shadow-md shadow-[#166EA0]/15 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-[580px]">
              <span className="inline-flex rounded-full bg-white/18 border border-white/25 px-3 py-1 text-[11.5px] font-bold">
                Dành cho chủ cơ sở
              </span>
              <h2 className="mt-2.5 text-[19px] sm:text-[21px] font-extrabold leading-snug">
                Bạn đang vận hành sân thể thao hoặc phòng học nhóm?
              </h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-white/90">
                Khởi tạo cơ sở miễn phí và nhận trang đặt lịch trực tuyến
                /[slug] cùng VietQR tự động trong vài phút.
              </p>
            </div>
            <Link
              href={Config.PATHNAME.ONBOARDING}
              className="inline-flex h-[44px] items-center justify-center rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] px-5 text-[13.5px] font-bold shadow-sm transition-all shrink-0"
            >
              Mở trang đặt lịch miễn phí →
            </Link>
          </section>
        )}
      </div>

      {/* Ticket & Payment Detail Modal */}
      <MyBookingDetailModal
        bookingId={modalBookingId}
        initialOpenCancel={modalOpenCancel}
        onClose={() => setModalBookingId(null)}
        onBookingCancelled={() => void loadBookings(tab, activeKeyword, page)}
      />
    </div>
  );
}
