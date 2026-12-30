'use client';

import { useEffect, useState } from 'react';
import { CustomerFlagBadge } from '@/features/customer-flags/components/CustomerFlagBadge';
import { CustomerFlagAction } from '@/features/customer-flags/types';
import { BookingPaymentSection } from '@/features/payment/components/BookingPaymentSection';
import { PaymentStatusBadge } from '@/features/payment/components/PaymentStatusBadge';
import { BookingPaymentOverviewResponse } from '@/features/payment/types';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import {
  formatInstantVietnam,
  formatIsoDateVietnamese,
} from '@/features/public-booking/utils/publicBookingHelpers';
import { operationsCalendarApi } from '../api/operationsCalendarApi';
import { ManageBookingItemResponse } from '../types';
import { getBookingVisualMeta } from '../utils/scheduleHelpers';

interface BookingDetailModalProps {
  booking: ManageBookingItemResponse;
  timezone: string;
  onClose: () => void;
  onUpdated: (updated: ManageBookingItemResponse, actionLabel: string) => void;
}

export function BookingDetailModal({
  booking,
  timezone,
  onClose,
  onUpdated,
}: BookingDetailModalProps) {
  const [busyAction, setBusyAction] = useState<
    'checkin' | 'complete' | 'cancel' | 'noshow' | null
  >(null);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showNoShowForm, setShowNoShowForm] = useState(false);
  const [noShowReason, setNoShowReason] = useState('');
  const [flagOnNoShow, setFlagOnNoShow] = useState(true);
  const [noShowFlagAction, setNoShowFlagAction] =
    useState<CustomerFlagAction>('REQUIRE_DEPOSIT');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const visual = getBookingVisualMeta(booking);
  const canCheckIn =
    booking.status === 'CONFIRMED' && !booking.checkedInAt;
  const canMarkNoShow =
    booking.status === 'CONFIRMED' && !booking.checkedInAt;
  const canComplete = booking.status === 'CONFIRMED';
  const canCancel =
    booking.status === 'HELD' || booking.status === 'CONFIRMED';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(booking.code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  };

  const handleCheckIn = async () => {
    setErrorMsg(null);
    setBusyAction('checkin');
    try {
      const updated = await operationsCalendarApi.checkInById(booking.id);
      onUpdated(updated, `Đã check-in đơn ${updated.code}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể check-in đơn này.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleComplete = async () => {
    setErrorMsg(null);
    setBusyAction('complete');
    try {
      const updated = await operationsCalendarApi.completeBooking(booking.id);
      onUpdated(updated, `Đã đánh dấu hoàn tất đơn ${updated.code}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể hoàn tất đơn này.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmCancel = async () => {
    setErrorMsg(null);
    setBusyAction('cancel');
    try {
      const updated = await operationsCalendarApi.cancelBooking(booking.id, {
        reason: cancelReason,
      });
      onUpdated(updated, `Đã hủy đơn ${updated.code} và nhả khung giờ trống.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể hủy đơn này.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmNoShow = async () => {
    setErrorMsg(null);
    setBusyAction('noshow');
    try {
      const updated = await operationsCalendarApi.markNoShow(booking.id, {
        reason: noShowReason.trim() || undefined,
        flagCustomer: flagOnNoShow,
        flagAction: flagOnNoShow ? noShowFlagAction : undefined,
      });
      setShowNoShowForm(false);
      onUpdated(
        updated,
        flagOnNoShow
          ? `Đã đánh dấu đơn ${updated.code} là Vắng mặt (No-show) và cập nhật cờ khách hàng.`
          : `Đã đánh dấu đơn ${updated.code} là Vắng mặt (No-show).`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể đánh dấu vắng mặt cho đơn này.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[660px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E2E8F0] shadow-xl my-auto">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold ${visual.badgeClass}`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${visual.dotClass}`}
                  aria-hidden="true"
                />
                {visual.label}
              </span>
              <PaymentStatusBadge status={booking.paymentStatus} />
              <span className="inline-flex rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-bold text-[#475569]">
                {booking.source === 'STAFF' ? 'Đặt tại quầy' : 'Đặt online'}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <h2
                id="booking-detail-modal-title"
                className="text-[20px] font-extrabold text-[#0F172A] tracking-tight"
              >
                {booking.code}
              </h2>
              <button
                type="button"
                onClick={handleCopyCode}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-bold text-[#1E7EB0] cursor-pointer"
              >
                {copiedCode ? 'Đã chép' : 'Sao chép mã'}
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Đóng chi tiết đơn đặt"
            onClick={onClose}
            className="h-9 w-9 rounded-xl border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] text-[18px] font-bold cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
            >
              {errorMsg}
            </div>
          )}

          {booking.customerFlag && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 space-y-1 ${
                booking.customerFlag.action === 'BLOCK'
                  ? 'border-[#FECACA] bg-[#FEF2F2]'
                  : 'border-[#FDE68A] bg-[#FFFBEB]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] font-extrabold text-[#0F172A]">
                  Cảnh báo khách lưu ý
                </p>
                <CustomerFlagBadge
                  action={booking.customerFlag.action}
                  noShowCount={booking.customerFlag.noShowCount}
                />
              </div>
              {booking.customerFlag.reason && (
                <p className="text-[12.5px] text-[#475569]">
                  {booking.customerFlag.reason}
                </p>
              )}
            </div>
          )}

          {/* Court & Time */}
          <div className="rounded-xl bg-[#EAF6FC]/70 border border-[#329DD2]/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold text-[#1E7EB0]">
                {booking.resourceName || 'Sân / Phòng'}
                {booking.resourceTypeName
                  ? ` · ${booking.resourceTypeName}`
                  : ''}
              </p>
              <p className="mt-0.5 text-[19px] font-extrabold text-[#0F172A]">
                {toShortTime(booking.startTime)} – {toShortTime(booking.endTime)}
              </p>
              <p className="text-[12.5px] font-semibold text-[#475569]">
                {formatIsoDateVietnamese(booking.date)} ({booking.durationMinutes}{' '}
                phút)
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Tổng tiền
              </p>
              <p className="text-[20px] font-extrabold text-[#0F172A]">
                {formatVnd(booking.priceTotal)}
              </p>
              <p className="text-[12px] font-semibold text-[#1E7EB0]">
                Cọc: {formatVnd(booking.depositRequired)}
              </p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Khách hàng
              </p>
              <p className="font-extrabold text-[#0F172A]">
                {booking.customerName || 'Chưa cập nhật tên'}
              </p>
              {booking.customerPhone && (
                <p className="text-[13px] text-[#1E7EB0] font-semibold">
                  <a href={`tel:${booking.customerPhone}`} className="hover:underline">
                    {booking.customerPhone}
                  </a>
                </p>
              )}
              {booking.customerEmail && (
                <p className="text-[12.5px] text-[#64748B] break-all">
                  {booking.customerEmail}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Ghi chú &amp; số người
              </p>
              <p className="text-[#0F172A]">
                Số người:{' '}
                <strong>
                  {booking.participants != null
                    ? `${booking.participants} người`
                    : 'Không khai báo'}
                </strong>
              </p>
              {booking.purpose && (
                <p className="text-[12.5px] text-[#475569]">
                  Mục đích: {booking.purpose}
                </p>
              )}
              {booking.note && (
                <p className="text-[12.5px] text-[#475569]">
                  Ghi chú: {booking.note}
                </p>
              )}
            </div>
          </div>

          {/* Timestamps */}
          <div className="rounded-xl border border-[#E2E8F0] p-3.5 text-[12.5px] text-[#475569] space-y-1">
            {booking.confirmedAt && (
              <p>
                Xác nhận lúc:{' '}
                <strong className="text-[#0F172A]">
                  {formatInstantVietnam(booking.confirmedAt, timezone)}
                </strong>
              </p>
            )}
            {booking.holdExpiresAt && booking.status === 'HELD' && (
              <p>
                Hết hạn giữ chỗ lúc:{' '}
                <strong className="text-[#B45309]">
                  {formatInstantVietnam(booking.holdExpiresAt, timezone)}
                </strong>
              </p>
            )}
            {booking.checkedInAt && (
              <p>
                Đã check-in lúc:{' '}
                <strong className="text-[#059669]">
                  {formatInstantVietnam(booking.checkedInAt, timezone)}
                </strong>
              </p>
            )}
            {booking.cancelledAt && (
              <p>
                Đã hủy lúc:{' '}
                <strong className="text-[#B91C1C]">
                  {formatInstantVietnam(booking.cancelledAt, timezone)}
                </strong>
                {booking.cancelReason ? ` · Lý do: ${booking.cancelReason}` : ''}
              </p>
            )}
          </div>

          {/* Payment Management & Counter Reconciliation */}
          <BookingPaymentSection
            bookingId={booking.id}
            bookingStatus={booking.status}
            timezone={timezone}
            onPaymentChanged={(
              overview: BookingPaymentOverviewResponse,
              message: string,
            ) => {
              onUpdated(
                {
                  ...booking,
                  status: overview.bookingStatus,
                  confirmedAt: overview.confirmedAt ?? booking.confirmedAt,
                  netPaid: overview.netPaid,
                  paymentStatus: overview.paymentStatus,
                },
                message,
              );
            }}
          />

          {/* Expandable Cancel Confirmation Box */}
          {showCancelForm && canCancel && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/70 p-4 space-y-3">
              <label
                htmlFor="manage-cancel-reason"
                className="block text-[12.5px] font-bold text-[#991B1B]"
              >
                Lý do hủy đơn (tùy chọn — khung giờ sẽ được nhả trống ngay lập tức)
              </label>
              <input
                id="manage-cancel-reason"
                type="text"
                maxLength={500}
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                placeholder="VD: Khách gọi báo bận / Bảo trì sân đột xuất"
                className="w-full h-[40px] rounded-xl border border-[#FCA5A5] bg-white px-3 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#DC2626]"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelForm(false)}
                  className="h-[36px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[12.5px] font-semibold text-[#475569] cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleConfirmCancel()}
                  className="h-[36px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-4 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  {busyAction === 'cancel' ? 'Đang hủy...' : 'Xác nhận hủy đơn'}
                </button>
              </div>
            </div>
          )}

          {/* Expandable No-show Confirmation Box */}
          {showNoShowForm && canMarkNoShow && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/80 p-4 space-y-3">
              <p className="text-[13px] font-extrabold text-[#92400E]">
                Đánh dấu khách không đến sân (No-show)
              </p>
              <input
                id="manage-noshow-reason"
                type="text"
                maxLength={500}
                value={noShowReason}
                onChange={e => setNoShowReason(e.target.value)}
                placeholder="Ghi chú (VD: Quá giờ 20 phút không đến, gọi không nghe máy)"
                className="w-full h-[40px] rounded-xl border border-[#FCD34D] bg-white px-3 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#D97706]"
              />

              <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#78350F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={flagOnNoShow}
                  onChange={e => setFlagOnNoShow(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#D97706]"
                />
                <span>
                  Tự động ghi nhận vào danh sách Khách lưu ý (+1 lần no-show)
                </span>
              </label>

              {flagOnNoShow && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-semibold text-[#78350F]">
                    Áp dụng lần đặt sau:
                  </span>
                  <select
                    aria-label="Chọn hành động cờ khách hàng"
                    value={noShowFlagAction}
                    onChange={e =>
                      setNoShowFlagAction(e.target.value as CustomerFlagAction)
                    }
                    className="h-[34px] rounded-lg border border-[#FCD34D] bg-white px-2.5 text-[12.5px] font-bold text-[#0F172A]"
                  >
                    <option value="REQUIRE_DEPOSIT">
                      Bắt buộc đặt cọc (50%)
                    </option>
                    <option value="BLOCK">Chặn đặt sân tại cơ sở</option>
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNoShowForm(false)}
                  className="h-[36px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[12.5px] font-semibold text-[#475569] cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleConfirmNoShow()}
                  className="h-[36px] rounded-xl bg-[#D97706] hover:bg-[#B45309] px-4 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  {busyAction === 'noshow'
                    ? 'Đang lưu...'
                    : 'Xác nhận No-show'}
                </button>
              </div>
            </div>
          )}

          {/* Primary Actions Footer */}
          <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {canCancel && !showCancelForm && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => {
                    setShowNoShowForm(false);
                    setShowCancelForm(true);
                  }}
                  className="h-[42px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-4 text-[13px] font-bold text-[#B91C1C] transition-colors cursor-pointer disabled:opacity-60"
                >
                  Hủy đơn
                </button>
              )}

              {canMarkNoShow && !showNoShowForm && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => {
                    setShowCancelForm(false);
                    setShowNoShowForm(true);
                  }}
                  className="h-[42px] rounded-xl border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] px-3.5 text-[13px] font-bold text-[#B45309] transition-colors cursor-pointer disabled:opacity-60"
                >
                  Không đến (No-show)
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canCheckIn && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleCheckIn()}
                  className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busyAction === 'checkin'
                    ? 'Đang check-in...'
                    : 'Check-in khách đến'}
                </button>
              )}

              {canComplete && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleComplete()}
                  className={`h-[42px] rounded-xl px-4 text-[13.5px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60 ${
                    canCheckIn
                      ? 'bg-[#10B981] hover:bg-[#059669] text-white'
                      : 'bg-[#329DD2] hover:bg-[#1E7EB0] text-white'
                  }`}
                >
                  {busyAction === 'complete'
                    ? 'Đang xử lý...'
                    : 'Hoàn tất đơn'}
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="h-[42px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
