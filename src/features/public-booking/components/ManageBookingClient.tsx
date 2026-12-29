'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/api/Fetcher';
import { publicBookingClientApi } from '../api/publicVenueClientApi';
import { PublicBookingDetailResponse } from '../types';
import { formatInstantVietnam } from '../utils/publicBookingHelpers';
import { BookingTicketCard } from './BookingTicketCard';

interface ManageBookingClientProps {
  initialBooking: PublicBookingDetailResponse;
  manageToken: string;
}

export function ManageBookingClient({
  initialBooking,
  manageToken,
}: ManageBookingClientProps) {
  const [booking, setBooking] =
    useState<PublicBookingDetailResponse>(initialBooking);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);
    setCancelSuccess(null);
    try {
      const updated = await publicBookingClientApi.cancelByManageToken(
        manageToken,
        cancelReason,
      );
      setBooking(updated);
      setShowCancelForm(false);
      setCancelReason('');
      setCancelSuccess(
        'Đã hủy đơn đặt chỗ thành công. Khung giờ đã được nhả lại trên hệ thống.',
      );
    } catch (error) {
      setCancelError(
        error instanceof ApiError
          ? error.message
          : 'Không thể hủy đơn lúc này. Vui lòng thử lại.',
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <main className="mx-auto max-w-[920px] px-5 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#1E7EB0]">
            Quản lý đơn đặt chỗ
          </p>
          <h1 className="mt-1 text-[24px] sm:text-[28px] font-extrabold text-[#0F172A]">
            Đơn đặt #{booking.code}
          </h1>
        </div>
        <Link
          href={`/${booking.venueSlug}`}
          className="inline-flex h-[40px] items-center justify-center rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-bold text-[#0F172A] transition-colors"
        >
          Xem lịch cơ sở
        </Link>
      </div>

      {cancelSuccess && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-[13.5px] font-semibold text-[#059669]"
        >
          {cancelSuccess}
        </div>
      )}

      {cancelError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
        >
          {cancelError}
        </div>
      )}

      <BookingTicketCard booking={booking} />

      {/* Cancellation Action / Policy Card */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#0F172A]">
              Chính sách hủy &amp; hỗ trợ đơn đặt
            </h2>
            <p className="mt-1 text-[13.5px] text-[#475569]">
              {booking.freeCancelHours > 0
                ? `Hủy miễn phí trước giờ bắt đầu ${booking.freeCancelHours} giờ (hạn cuối: ${formatInstantVietnam(booking.freeCancelDeadline, booking.timezone)}).`
                : 'Cơ sở hỗ trợ hủy linh hoạt trước giờ bắt đầu.'}
            </p>
          </div>

          {booking.canCancel && !showCancelForm && (
            <button
              type="button"
              onClick={() => {
                setShowCancelForm(true);
                setCancelError(null);
              }}
              className="h-[40px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-4 text-[13.5px] font-bold text-[#B91C1C] transition-colors cursor-pointer"
            >
              Hủy đơn đặt chỗ
            </button>
          )}
        </div>

        {booking.canCancel && showCancelForm && (
          <div className="rounded-xl bg-[#FEF2F2]/70 border border-[#FECACA] p-4 space-y-3">
            <label
              htmlFor="cancel-reason"
              className="block text-[13px] font-bold text-[#991B1B]"
            >
              Lý do hủy đơn (tùy chọn)
            </label>
            <textarea
              id="cancel-reason"
              rows={2}
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              placeholder="Ví dụ: Đổi kế hoạch, bận đột xuất..."
              className="w-full rounded-xl border border-[#FECACA] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#DC2626]"
            />
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setShowCancelForm(false)}
                className="h-[38px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 text-[13px] font-semibold text-[#475569] cursor-pointer"
              >
                Giữ lại đơn
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="h-[38px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-4 text-[13px] font-bold text-white cursor-pointer disabled:opacity-60"
              >
                {isCancelling ? 'Đang hủy đơn...' : 'Xác nhận hủy đơn'}
              </button>
            </div>
          </div>
        )}

        {booking.status === 'CONFIRMED' && !booking.canCancel && (
          <p className="text-[13px] font-medium text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3">
            {booking.checkedInAt
              ? 'Đơn đã check-in tại sân nên không thể tự hủy online.'
              : `Đã quá thời hạn tự hủy miễn phí (${formatInstantVietnam(booking.freeCancelDeadline, booking.timezone)}). Vui lòng liên hệ trực tiếp cơ sở${
                  booking.venuePhone ? ` qua số ${booking.venuePhone}` : ''
                } để được hỗ trợ.`}
          </p>
        )}

        {booking.status === 'CANCELLED' && (
          <div className="pt-2">
            <Link
              href={`/${booking.venueSlug}`}
              className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors"
            >
              Đặt khung giờ khác tại {booking.venueName}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
