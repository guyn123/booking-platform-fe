'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/api/Fetcher';
import {
  getPaymentKindLabel,
  getPaymentMethodLabel,
  getPaymentRecordStatusMeta,
} from '@/features/payment/utils/paymentHelpers';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { BookingTicketCard } from '@/features/public-booking/components/BookingTicketCard';
import { formatInstantVietnam } from '@/features/public-booking/utils/publicBookingHelpers';
import { myBookingApi } from '../api/myBookingApi';
import { CustomerBookingDetailResponse } from '../types';

interface MyBookingDetailModalProps {
  bookingId: string | null;
  initialOpenCancel: boolean;
  onClose: () => void;
  onBookingCancelled: () => void;
}

export function MyBookingDetailModal({
  bookingId,
  initialOpenCancel,
  onClose,
  onBookingCancelled,
}: MyBookingDetailModalProps) {
  const [detail, setDetail] = useState<CustomerBookingDetailResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [showCancelBox, setShowCancelBox] = useState<boolean>(initialOpenCancel);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!bookingId) return;

    let active = true;
    setIsLoading(true);
    setLoadError(null);
    setDetail(null);
    setShowCancelBox(initialOpenCancel);
    setCancelReason('');
    setCancelError(null);
    setCancelSuccess(null);

    myBookingApi
      .getDetail(bookingId)
      .then((res) => {
        if (!active) return;
        setDetail(res);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải chi tiết vé lúc này.',
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookingId, initialOpenCancel]);

  useEffect(() => {
    if (!bookingId) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookingId, onClose]);

  if (!bookingId) {
    return null;
  }

  const handleConfirmCancel = async () => {
    if (!detail) return;
    setIsCancelling(true);
    setCancelError(null);
    setCancelSuccess(null);
    try {
      const updated = await myBookingApi.cancel(detail.booking.id, cancelReason);
      setDetail(updated);
      setShowCancelBox(false);
      setCancelReason('');
      setCancelSuccess(
        'Đã hủy đơn đặt chỗ thành công. Khung giờ đã được nhả lại trên hệ thống.',
      );
      onBookingCancelled();
    } catch (err) {
      setCancelError(
        err instanceof ApiError
          ? err.message
          : 'Không thể hủy đơn lúc này. Vui lòng thử lại.',
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết vé đặt chỗ"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#0F172A]/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[920px] max-h-[90vh] flex flex-col rounded-3xl bg-[#F8FAFC] shadow-2xl border border-[#E2E8F0] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 bg-white border-b border-[#E2E8F0] px-5 sm:px-6 py-4">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#1E7EB0]">
              Chi tiết đơn &amp; vé check-in
            </p>
            <h2 className="text-[18px] font-extrabold text-[#0F172A]">
              {detail ? `Đơn đặt #${detail.booking.code}` : 'Đang tải thông tin vé...'}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chi tiết vé"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[18px] font-bold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {isLoading && (
            <div
              role="status"
              aria-busy="true"
              className="rounded-2xl bg-white border border-[#E2E8F0] p-8 space-y-4 animate-pulse"
            >
              <div className="h-6 w-1/2 rounded bg-[#E2E8F0]" />
              <div className="h-24 w-full rounded-xl bg-[#F1F5F9]" />
              <div className="h-32 w-full rounded-xl bg-[#F1F5F9]" />
            </div>
          )}

          {loadError && !isLoading && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 text-[14px] font-semibold text-[#B91C1C]"
            >
              {loadError}
            </div>
          )}

          {cancelSuccess && (
            <div
              role="status"
              className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-[13.5px] font-semibold text-[#059669]"
            >
              {cancelSuccess}
            </div>
          )}

          {cancelError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
            >
              {cancelError}
            </div>
          )}

          {detail && !isLoading && (
            <>
              <BookingTicketCard booking={detail.booking} />

              {/* Payment Transactions History */}
              <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                    Lịch sử giao dịch thanh toán ({detail.payments.length})
                  </h3>
                  <span className="text-[12.5px] font-semibold text-[#475569]">
                    Còn lại tại sân:{' '}
                    <strong className="text-[#0F172A]">
                      {formatVnd(detail.remainingAmount)}
                    </strong>
                  </span>
                </div>

                {detail.payments.length === 0 ? (
                  <p className="text-[13px] text-[#64748B]">
                    Chưa có giao dịch trực tuyến nào được ghi nhận cho đơn này.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E2E8F0]">
                    {detail.payments.map((payment) => {
                      const recMeta = getPaymentRecordStatusMeta(payment.status);
                      return (
                        <li
                          key={payment.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-[#0F172A]">
                                {getPaymentKindLabel(payment.kind)} ·{' '}
                                {getPaymentMethodLabel(payment.method)}
                              </span>
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold ${recMeta.badgeClass}`}
                              >
                                {recMeta.label}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#64748B]">
                              {formatInstantVietnam(
                                payment.paidAt || payment.createdAt,
                                detail.booking.timezone,
                              )}
                              {payment.providerTxnRef
                                ? ` · Mã GD: ${payment.providerTxnRef}`
                                : ''}
                            </p>
                          </div>
                          <span className="font-extrabold text-[14.5px] text-[#0F172A]">
                            {payment.kind === 'REFUND' ? '-' : '+'}
                            {formatVnd(payment.amount)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Policy & Cancellation Section */}
              <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                      Chính sách hủy &amp; đặt lại
                    </h3>
                    <p className="mt-1 text-[13px] text-[#475569]">
                      {detail.booking.freeCancelHours > 0
                        ? `Hủy miễn phí trước giờ chơi ${detail.booking.freeCancelHours} giờ (hạn cuối: ${formatInstantVietnam(detail.booking.freeCancelDeadline, detail.booking.timezone)}).`
                        : 'Cơ sở cho phép hủy linh hoạt trước giờ bắt đầu.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/${encodeURIComponent(detail.booking.venueSlug)}`}
                      className="inline-flex h-[40px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white transition-colors"
                    >
                      Đặt lại cơ sở này
                    </Link>

                    {detail.booking.canCancel && !showCancelBox && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowCancelBox(true);
                          setCancelError(null);
                        }}
                        className="h-[40px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-4 text-[13px] font-bold text-[#B91C1C] cursor-pointer"
                      >
                        Hủy đơn đặt chỗ
                      </button>
                    )}
                  </div>
                </div>

                {detail.booking.canCancel && showCancelBox && (
                  <div className="rounded-xl bg-[#FEF2F2]/75 border border-[#FECACA] p-4 space-y-3">
                    <label
                      htmlFor="my-booking-cancel-reason"
                      className="block text-[13px] font-bold text-[#991B1B]"
                    >
                      Lý do hủy đơn (tùy chọn)
                    </label>
                    <textarea
                      id="my-booking-cancel-reason"
                      rows={2}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Ví dụ: Bận việc đột xuất, đổi sang khung giờ khác..."
                      className="w-full rounded-xl border border-[#FECACA] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#DC2626]"
                    />
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isCancelling}
                        onClick={() => setShowCancelBox(false)}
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

                {detail.booking.status === 'CONFIRMED' &&
                  !detail.booking.canCancel && (
                    <p className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-[13px] font-medium text-[#B45309]">
                      {detail.booking.checkedInAt
                        ? 'Đơn đã check-in tại sân nên không thể tự hủy online.'
                        : `Đã qua thời hạn tự hủy miễn phí (${formatInstantVietnam(detail.booking.freeCancelDeadline, detail.booking.timezone)}). Vui lòng liên hệ cơ sở${detail.booking.venuePhone ? ` (${detail.booking.venuePhone})` : ''} để được hỗ trợ.`}
                    </p>
                  )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
