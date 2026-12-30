'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'antd/es/qr-code';
import { ApiError } from '@/api/Fetcher';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { publicBookingClientApi } from '@/features/public-booking/api/publicVenueClientApi';
import { BookingConfirmResponse } from '@/features/public-booking/types';
import { publicPaymentApi } from '../api/paymentApi';
import { PaymentResponse } from '../types';

interface VietQrPaymentStepProps {
  bookingId: string;
  holdToken: string;
  payment: PaymentResponse;
  isExpired: boolean;
  isReleasing: boolean;
  onConfirmed: (result: BookingConfirmResponse) => void;
  onBackToContact: () => void;
  onReleaseAndClose: () => void;
}

export function VietQrPaymentStep({
  bookingId,
  holdToken,
  payment,
  isExpired,
  isReleasing,
  onConfirmed,
  onBackToContact,
  onReleaseAndClose,
}: VietQrPaymentStepProps) {
  const [copiedKey, setCopiedKey] = useState<
    'account' | 'amount' | 'content' | null
  >(null);
  const [isChecking, setIsChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const claimingRef = useRef(false);
  const onConfirmedRef = useRef(onConfirmed);

  useEffect(() => {
    onConfirmedRef.current = onConfirmed;
  }, [onConfirmed]);

  const checkPaymentStatus = useCallback(
    async (manual = false) => {
      if (claimingRef.current || isExpired) {
        return;
      }
      if (manual) {
        setIsChecking(true);
        setErrorMessage(null);
        setStatusMessage(null);
      }
      try {
        const overview = await publicPaymentApi.getPublicPaymentStatus(
          bookingId,
          holdToken,
        );
        if (
          overview.bookingStatus === 'CONFIRMED' ||
          overview.bookingStatus === 'COMPLETED'
        ) {
          claimingRef.current = true;
          const claimed = await publicBookingClientApi.claimConfirmedTicket(
            bookingId,
            holdToken,
          );
          onConfirmedRef.current(claimed);
          return;
        }
        if (manual) {
          setStatusMessage(
            'Chưa ghi nhận chuyển khoản. Nếu bạn vừa chuyển xong, vui lòng đợi 5–10 giây hoặc báo nhân viên quầy xác nhận.',
          );
        }
      } catch (err) {
        if (manual) {
          setErrorMessage(
            err instanceof ApiError
              ? err.message
              : 'Không thể kiểm tra trạng thái thanh toán lúc này.',
          );
        }
      } finally {
        if (manual) {
          setIsChecking(false);
        }
      }
    },
    [bookingId, holdToken, isExpired],
  );

  useEffect(() => {
    if (isExpired) return undefined;
    const interval = window.setInterval(() => {
      void checkPaymentStatus(false);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [checkPaymentStatus, isExpired]);

  const copyValue = async (
    value: string,
    key: 'account' | 'amount' | 'content',
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard may be restricted in insecure contexts
    }
  };

  const isPayOs = payment.provider === 'PAYOS';

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] px-3 py-1 text-[11.5px] font-bold text-[#1E7EB0]">
            <span
              className="h-2 w-2 rounded-full bg-[#329DD2] animate-pulse"
              aria-hidden="true"
            />
            {isPayOs
              ? 'VietQR PRO · Tự động xác nhận qua payOS'
              : 'VietQR 247 · Chuyển khoản ngân hàng'}
          </span>
          <h3 className="mt-2 text-[17px] font-extrabold text-[#0F172A]">
            Quét mã QR để thanh toán{' '}
            {payment.kind === 'FULL' ? 'toàn bộ' : 'tiền cọc'}
          </h3>
        </div>
        <span className="text-[19px] font-extrabold text-[#EB2F33]">
          {formatVnd(payment.amount)}
        </span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B91C1C]"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#BAE6FD] bg-[#EAF6FC] px-3.5 py-2.5 text-[13px] font-medium text-[#0C4A6E]"
        >
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[224px_1fr] gap-5 items-start">
        {/* Left: Scannable QR Box */}
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col items-center text-center">
          {payment.qrCode ? (
            <div className="rounded-xl bg-white p-2.5 border border-[#E2E8F0] shadow-xs">
              <QRCode
                value={payment.qrCode}
                type="svg"
                size={176}
                bordered={false}
                color="#0F172A"
                bgColor="#FFFFFF"
              />
            </div>
          ) : (
            <div className="rounded-xl bg-white border border-dashed border-[#CBD5E1] px-4 py-10 text-[12.5px] text-[#64748B]">
              Không có dữ liệu mã QR.
            </div>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-[#475569]">
            Mở ứng dụng ngân hàng bất kỳ, chọn <strong>Quét mã QR</strong> để
            điền sẵn số tiền và nội dung.
          </p>
        </div>

        {/* Right: Bank Transfer Details */}
        <div className="space-y-3 text-[13.5px]">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#64748B]">Ngân hàng</span>
              <span className="font-bold text-[#0F172A] text-right">
                {payment.bankShortName || 'Ngân hàng nhận'}{' '}
                {payment.bankBin ? `(${payment.bankBin})` : ''}
              </span>
            </div>

            {payment.bankAccountNo && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Số tài khoản</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-extrabold text-[#0F172A]">
                    {payment.bankAccountNo}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyValue(payment.bankAccountNo!, 'account')}
                    className="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-2 py-0.5 text-[11.5px] font-bold text-[#1E7EB0] cursor-pointer"
                  >
                    {copiedKey === 'account' ? 'Đã chép' : 'Chép'}
                  </button>
                </div>
              </div>
            )}

            {payment.bankAccountName && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Chủ tài khoản</span>
                <span className="font-bold text-[#0F172A] text-right uppercase">
                  {payment.bankAccountName}
                </span>
              </div>
            )}

            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[#64748B]">Số tiền chính xác</span>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#EB2F33]">
                  {formatVnd(payment.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(String(payment.amount), 'amount')}
                  className="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-2 py-0.5 text-[11.5px] font-bold text-[#1E7EB0] cursor-pointer"
                >
                  {copiedKey === 'amount' ? 'Đã chép' : 'Chép'}
                </button>
              </div>
            </div>

            {payment.transferContent && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[#64748B]">Nội dung CK</span>
                <div className="flex items-center gap-2">
                  <code className="rounded-md bg-[#EAF6FC] px-2 py-0.5 font-mono font-extrabold text-[#1E7EB0]">
                    {payment.transferContent}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(payment.transferContent!, 'content')
                    }
                    className="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-2 py-0.5 text-[11.5px] font-bold text-[#1E7EB0] cursor-pointer"
                  >
                    {copiedKey === 'content' ? 'Đã chép' : 'Chép'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 text-[12.5px] text-[#92400E]">
            Vui lòng <strong>giữ nguyên nội dung chuyển khoản</strong>. Hệ thống
            tự động kiểm tra mỗi 4 giây và xuất vé QR ngay khi nhận được tiền.
          </p>

          {payment.checkoutUrl && (
            <a
              href={payment.checkoutUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full h-[40px] items-center justify-center rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] text-[13px] font-bold text-[#1E7EB0] transition-colors"
            >
              Mở cổng thanh toán trực tiếp ↗
            </a>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isReleasing || isChecking}
            onClick={onBackToContact}
            className="h-[42px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-3.5 text-[13px] font-semibold text-[#475569] cursor-pointer disabled:opacity-60"
          >
            ← Quay lại
          </button>
          <button
            type="button"
            disabled={isReleasing || isChecking}
            onClick={onReleaseAndClose}
            className="h-[42px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3.5 text-[13px] font-semibold text-[#B91C1C] cursor-pointer disabled:opacity-60"
          >
            {isReleasing ? 'Đang hủy...' : 'Hủy giữ chỗ'}
          </button>
        </div>

        <button
          type="button"
          disabled={isChecking || isExpired}
          onClick={() => void checkPaymentStatus(true)}
          className="h-[44px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {isChecking
            ? 'Đang kiểm tra thanh toán...'
            : 'Tôi đã chuyển khoản · Kiểm tra ngay'}
        </button>
      </div>
    </div>
  );
}
