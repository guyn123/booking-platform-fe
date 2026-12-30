'use client';

import { useState } from 'react';
import Link from 'next/link';
import QRCode from 'antd/es/qr-code';
import { PaymentStatusBadge } from '@/features/payment/components/PaymentStatusBadge';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import { BookingStatus, PublicBookingDetailResponse } from '../types';
import {
  formatInstantVietnam,
  formatIsoDateVietnamese,
} from '../utils/publicBookingHelpers';

interface BookingTicketCardProps {
  booking: PublicBookingDetailResponse;
  manageToken?: string;
}

function getStatusBadge(status: BookingStatus): {
  label: string;
  classes: string;
  dotClass: string;
} {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Đã xác nhận',
        classes: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
        dotClass: 'bg-[#10B981]',
      };
    case 'COMPLETED':
      return {
        label: 'Đã hoàn tất',
        classes: 'bg-[#EAF6FC] text-[#1E7EB0] border-[#BAE6FD]',
        dotClass: 'bg-[#329DD2]',
      };
    case 'CANCELLED':
      return {
        label: 'Đã hủy',
        classes: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
        dotClass: 'bg-[#DC2626]',
      };
    case 'EXPIRED':
      return {
        label: 'Hết hạn giữ chỗ',
        classes: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
        dotClass: 'bg-[#94A3B8]',
      };
    case 'NO_SHOW':
      return {
        label: 'Không đến sân',
        classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        dotClass: 'bg-[#F59E0B]',
      };
    default:
      return {
        label: 'Đang giữ chỗ',
        classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        dotClass: 'bg-[#F59E0B]',
      };
  }
}

export function BookingTicketCard({
  booking,
  manageToken,
}: BookingTicketCardProps) {
  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | null>(null);

  const badge = getStatusBadge(booking.status);
  const showQr =
    booking.status === 'CONFIRMED' || booking.status === 'COMPLETED';
  const managePath = manageToken ? `/don-dat/${manageToken}` : null;

  const copyText = async (value: string, key: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm overflow-hidden">
      {/* Top Boarding-Pass Banner */}
      <div
        className="px-5 sm:px-6 py-5 text-white flex flex-wrap items-center justify-between gap-3"
        style={{
          background:
            'linear-gradient(135deg, #329DD2 0%, #248EC4 60%, #1A77AD 100%)',
        }}
      >
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-white/85">
            Vé đặt chỗ điện tử · ĐặtChỗ
          </p>
          <h2 className="mt-1 text-[20px] sm:text-[22px] font-extrabold leading-tight">
            {booking.venueName}
          </h2>
          <p className="mt-0.5 text-[13px] text-white/90">
            {booking.venueAddress}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold ${badge.classes}`}
        >
          <span
            className={`h-2 w-2 rounded-full ${badge.dotClass}`}
            aria-hidden="true"
          />
          {badge.label}
        </span>
      </div>

      {/* Main Content Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 items-start">
        {/* Left: Booking Details */}
        <div className="space-y-5">
          {/* Time & Resource Highlight */}
          <div className="rounded-xl bg-[#EAF6FC]/70 border border-[#329DD2]/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold text-[#1E7EB0]">
                {booking.resourceName}
                {booking.resourceTypeName ? ` · ${booking.resourceTypeName}` : ''}
              </p>
              <p className="mt-0.5 text-[20px] font-extrabold text-[#0F172A]">
                {toShortTime(booking.startTime)} – {toShortTime(booking.endTime)}
              </p>
              <p className="text-[13px] font-semibold text-[#475569]">
                {formatIsoDateVietnamese(booking.date)} ({booking.durationMinutes}{' '}
                phút)
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Mã check-in
              </span>
              <div className="mt-0.5 flex items-center gap-2">
                <code className="rounded-lg bg-white border border-[#329DD2]/35 px-2.5 py-1 text-[15px] font-extrabold tracking-wide text-[#0F172A]">
                  {booking.code}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(booking.code, 'code')}
                  className="rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-2.5 py-1 text-[12px] font-semibold text-[#1E7EB0] cursor-pointer"
                >
                  {copiedKey === 'code' ? 'Đã chép' : 'Sao chép'}
                </button>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Thông tin người đặt
              </p>
              <p className="mt-1 font-bold text-[#0F172A]">
                {booking.guestName || 'Khách đặt lịch'}
              </p>
              {booking.guestPhone && (
                <p className="text-[13px] text-[#475569]">{booking.guestPhone}</p>
              )}
              {booking.guestEmail && (
                <p className="text-[12.5px] text-[#64748B] break-all">
                  {booking.guestEmail}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Thông tin bổ sung
              </p>
              <p className="mt-1 text-[#0F172A]">
                Số người:{' '}
                <strong>
                  {booking.participants != null
                    ? `${booking.participants} người`
                    : 'Chưa khai báo'}
                </strong>
              </p>
              {booking.venuePhone && (
                <p className="text-[13px] text-[#475569]">
                  Hotline sân:{' '}
                  <a
                    href={`tel:${booking.venuePhone}`}
                    className="font-semibold text-[#1E7EB0] hover:underline"
                  >
                    {booking.venuePhone}
                  </a>
                </p>
              )}
              {booking.note && (
                <p className="mt-1 text-[12.5px] text-[#475569]">
                  Ghi chú: {booking.note}
                </p>
              )}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Chi tiết thanh toán
              </p>
              {booking.paymentStatus && (
                <PaymentStatusBadge status={booking.paymentStatus} />
              )}
            </div>

            {booking.priceBreakdown.length > 0 && (
              <ul className="divide-y divide-[#E2E8F0] text-[13px]">
                {booking.priceBreakdown.map((seg, idx) => (
                  <li
                    key={`${seg.ruleId ?? idx}-${idx}`}
                    className="py-1.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[#475569]">
                      <strong className="text-[#0F172A]">
                        {seg.ruleName ?? 'Khung giá'}
                      </strong>{' '}
                      {seg.startTime && seg.endTime
                        ? `(${toShortTime(seg.startTime)} – ${toShortTime(seg.endTime)})`
                        : ''}
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      {seg.amount != null ? formatVnd(seg.amount) : '—'}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-[#0F172A]">
                  Tổng tiền đơn đặt
                </span>
                <span className="text-[19px] font-extrabold text-[#0F172A]">
                  {formatVnd(booking.priceTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#475569]">Tiền cọc áp dụng</span>
                <span className="font-bold text-[#1E7EB0]">
                  {booking.depositRequired > 0
                    ? formatVnd(booking.depositRequired)
                    : 'Miễn cọc (0đ)'}
                </span>
              </div>
              {booking.netPaid != null && (
                <>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#475569]">Đã thanh toán</span>
                    <span className="font-bold text-[#059669]">
                      {formatVnd(booking.netPaid)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#475569]">Còn thanh toán tại sân</span>
                    <span className="font-extrabold text-[#0F172A]">
                      {formatVnd(Math.max(0, booking.priceTotal - booking.netPaid))}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Lifecycle Timestamps */}
          {(booking.checkedInAt || booking.cancelledAt) && (
            <div className="text-[12.5px] text-[#475569] space-y-1">
              {booking.checkedInAt && (
                <p>
                  Đã check-in lúc:{' '}
                  <strong className="text-[#059669]">
                    {formatInstantVietnam(booking.checkedInAt, booking.timezone)}
                  </strong>
                </p>
              )}
              {booking.cancelledAt && (
                <p>
                  Đã hủy lúc:{' '}
                  <strong className="text-[#B91C1C]">
                    {formatInstantVietnam(booking.cancelledAt, booking.timezone)}
                  </strong>
                  {booking.cancelReason ? ` · Lý do: ${booking.cancelReason}` : ''}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Scannable QR Check-in Box */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col items-center text-center">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
            Mã QR Check-in
          </p>
          {showQr ? (
            <>
              <div className="mt-3 rounded-xl bg-white p-2.5 border border-[#E2E8F0] shadow-xs">
                <QRCode
                  value={booking.code}
                  type="svg"
                  size={164}
                  bordered={false}
                  color="#0F172A"
                  bgColor="#FFFFFF"
                />
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-[#475569]">
                Xuất trình mã QR hoặc mã <strong>{booking.code}</strong> tại quầy lễ tân khi đến sân.
              </p>
            </>
          ) : (
            <div className="mt-3 rounded-xl bg-white border border-dashed border-[#CBD5E1] px-4 py-8 text-[12.5px] text-[#64748B]">
              Mã QR không còn hiệu lực do đơn ở trạng thái{' '}
              <strong>{badge.label}</strong>.
            </div>
          )}
        </div>
      </div>

      {/* Manage Link Callout (Shown right after confirm) */}
      {managePath && (
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold text-[#0F172A]">
              Lưu đường dẫn tự quản lý &amp; hủy đơn (không cần đăng nhập)
            </p>
            <p className="text-[12px] text-[#1E7EB0] truncate">{managePath}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const fullUrl =
                  typeof window !== 'undefined'
                    ? `${window.location.origin}${managePath}`
                    : managePath;
                copyText(fullUrl, 'link');
              }}
              className="h-[38px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3.5 text-[12.5px] font-bold text-[#0F172A] cursor-pointer"
            >
              {copiedKey === 'link' ? 'Đã chép link!' : 'Sao chép link'}
            </button>
            <Link
              href={managePath}
              className="inline-flex h-[38px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[12.5px] font-bold text-white shadow-xs transition-colors"
            >
              Mở trang quản lý đơn
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
