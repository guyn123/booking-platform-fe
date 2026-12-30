'use client';

import { useCallback, useEffect, useState } from 'react';
import QRCode from 'antd/es/qr-code';
import { ApiError } from '@/api/Fetcher';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { BookingStatus } from '@/features/public-booking/types';
import { formatInstantVietnam } from '@/features/public-booking/utils/publicBookingHelpers';
import { managePaymentApi } from '../api/paymentApi';
import {
  BookingPaymentOverviewResponse,
  PaymentMethod,
  PaymentResponse,
} from '../types';
import {
  getPaymentKindLabel,
  getPaymentMethodLabel,
  getPaymentRecordStatusMeta,
} from '../utils/paymentHelpers';
import { PaymentStatusBadge } from './PaymentStatusBadge';

interface BookingPaymentSectionProps {
  bookingId: string;
  bookingStatus: BookingStatus;
  timezone: string;
  onPaymentChanged: (
    overview: BookingPaymentOverviewResponse,
    message: string,
  ) => void;
}

type ActivePanel = 'collect' | 'refund' | null;

export function BookingPaymentSection({
  bookingId,
  bookingStatus,
  timezone,
  onPaymentChanged,
}: BookingPaymentSectionProps) {
  const [overview, setOverview] =
    useState<BookingPaymentOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [expandedQrId, setExpandedQrId] = useState<string | null>(null);

  // Collect form state
  const [collectMethod, setCollectMethod] = useState<'CASH' | 'VIETQR'>('CASH');
  const [collectAmount, setCollectAmount] = useState('');
  const [collectNote, setCollectNote] = useState('');

  // Refund form state
  const [refundMethod, setRefundMethod] = useState<PaymentMethod>('VIETQR');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await managePaymentApi.getBookingPaymentSummary(bookingId);
      setOverview(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể tải thông tin thanh toán của đơn này.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const canTakePayment =
    bookingStatus !== 'CANCELLED' &&
    bookingStatus !== 'EXPIRED' &&
    bookingStatus !== 'NO_SHOW';

  const openCollectPanel = () => {
    if (!overview) return;
    setErrorMsg(null);
    setCollectAmount(String(overview.remainingAmount));
    setCollectNote('');
    setActivePanel(prev => (prev === 'collect' ? null : 'collect'));
  };

  const openRefundPanel = () => {
    if (!overview) return;
    setErrorMsg(null);
    setRefundAmount(String(overview.netPaid));
    setRefundReason('');
    setActivePanel(prev => (prev === 'refund' ? null : 'refund'));
  };

  const handleConfirmPending = async (payment: PaymentResponse) => {
    setErrorMsg(null);
    setBusyKey(`confirm-${payment.id}`);
    try {
      const res = await managePaymentApi.confirmPendingPayment(payment.id);
      setOverview(res.overview);
      setExpandedQrId(null);
      onPaymentChanged(
        res.overview,
        `Đã xác nhận nhận ${formatVnd(payment.amount)} (${getPaymentKindLabel(payment.kind)}) cho đơn ${res.overview.bookingCode}.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể xác nhận giao dịch thanh toán.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleCancelPending = async (payment: PaymentResponse) => {
    setErrorMsg(null);
    setBusyKey(`cancel-${payment.id}`);
    try {
      const res = await managePaymentApi.cancelPendingPayment(
        payment.id,
        'Nhân viên hủy giao dịch chờ thanh toán',
      );
      setOverview(res.overview);
      if (expandedQrId === payment.id) setExpandedQrId(null);
      onPaymentChanged(
        res.overview,
        `Đã hủy giao dịch chờ thanh toán ${formatVnd(payment.amount)}.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể hủy giao dịch chờ thanh toán.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleGenerateCounterQr = async () => {
    if (!overview || overview.remainingAmount <= 0) return;
    setErrorMsg(null);
    setBusyKey('init-qr');
    try {
      const kind =
        overview.netPaid === 0 &&
        overview.depositRequired > 0 &&
        overview.bookingStatus === 'HELD'
          ? 'DEPOSIT'
          : overview.netPaid > 0
            ? 'BALANCE'
            : 'FULL';
      const created = await managePaymentApi.initializeManagePayment(
        bookingId,
        {
          method: 'VIETQR',
          kind,
          note: 'Tạo mã VietQR thu tiền tại quầy',
        },
      );
      await loadSummary();
      setExpandedQrId(created.id);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể tạo mã VietQR thu tiền. Vui lòng kiểm tra cấu hình ngân hàng cơ sở.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleCollectSubmit = async () => {
    if (!overview) return;
    const parsed = Number(collectAmount);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > overview.remainingAmount) {
      setErrorMsg(
        `Số tiền thu phải lớn hơn 0 và không vượt quá ${formatVnd(overview.remainingAmount)}.`,
      );
      return;
    }

    setErrorMsg(null);
    setBusyKey('collect');
    try {
      const kind =
        overview.netPaid === 0 &&
        overview.depositRequired > 0 &&
        parsed === overview.depositRequired
          ? 'DEPOSIT'
          : parsed === overview.priceTotal && overview.netPaid === 0
            ? 'FULL'
            : 'BALANCE';

      const res = await managePaymentApi.collectCounterPayment(bookingId, {
        method: collectMethod,
        kind,
        amount: Math.round(parsed),
        note: collectNote.trim() || undefined,
      });
      setOverview(res.overview);
      setActivePanel(null);
      onPaymentChanged(
        res.overview,
        `Đã ghi nhận thu ${formatVnd(res.payment.amount)} (${getPaymentMethodLabel(res.payment.method)}) cho đơn ${res.overview.bookingCode}.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể ghi nhận thanh toán tại quầy.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRefundSubmit = async () => {
    if (!overview) return;
    const parsed = Number(refundAmount);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > overview.netPaid) {
      setErrorMsg(
        `Số tiền hoàn phải từ 1đ đến ${formatVnd(overview.netPaid)}.`,
      );
      return;
    }

    setErrorMsg(null);
    setBusyKey('refund');
    try {
      const res = await managePaymentApi.refundBookingPayment(bookingId, {
        method: refundMethod,
        amount: Math.round(parsed),
        reason: refundReason.trim() || 'Hoàn tiền tại quầy',
      });
      setOverview(res.overview);
      setActivePanel(null);
      onPaymentChanged(
        res.overview,
        `Đã ghi nhận hoàn ${formatVnd(res.payment.amount)} cho đơn ${res.overview.bookingCode}.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Không thể ghi nhận hoàn tiền.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5"
      >
        <div className="h-4 w-36 rounded bg-[#E2E8F0] animate-pulse" />
        <div className="h-14 rounded-lg bg-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
          Thanh toán &amp; Đối soát
        </p>
        {overview && <PaymentStatusBadge status={overview.paymentStatus} />}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-semibold text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {overview && (
        <>
          {/* 3-Column Financial Summary */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
              <span className="block text-[10.5px] font-bold uppercase text-[#64748B]">
                Tổng đơn
              </span>
              <span className="text-[14px] font-extrabold text-[#0F172A]">
                {formatVnd(overview.priceTotal)}
              </span>
            </div>
            <div className="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
              <span className="block text-[10.5px] font-bold uppercase text-[#64748B]">
                Đã thực thu
              </span>
              <span className="text-[14px] font-extrabold text-[#059669]">
                {formatVnd(overview.netPaid)}
              </span>
            </div>
            <div className="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
              <span className="block text-[10.5px] font-bold uppercase text-[#64748B]">
                Còn phải thu
              </span>
              <span className="text-[14px] font-extrabold text-[#1E7EB0]">
                {formatVnd(overview.remainingAmount)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {canTakePayment && overview.remainingAmount > 0 && (
              <>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={openCollectPanel}
                  className="h-[36px] rounded-xl bg-[#10B981] hover:bg-[#059669] px-3.5 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  + Thu tiền tại quầy
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => void handleGenerateCounterQr()}
                  className="h-[36px] rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3.5 text-[12.5px] font-bold text-[#1E7EB0] cursor-pointer disabled:opacity-60"
                >
                  {busyKey === 'init-qr'
                    ? 'Đang tạo QR...'
                    : 'Tạo mã VietQR thu tiền'}
                </button>
              </>
            )}

            {overview.netPaid > 0 && (
              <button
                type="button"
                disabled={busyKey !== null}
                onClick={openRefundPanel}
                className="h-[36px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3.5 text-[12.5px] font-bold text-[#475569] cursor-pointer disabled:opacity-60"
              >
                Hoàn tiền
              </button>
            )}
          </div>

          {/* Inline Counter Collect Form */}
          {activePanel === 'collect' && (
            <div className="rounded-xl bg-white border border-[#A7F3D0] p-3.5 space-y-3">
              <p className="text-[13px] font-extrabold text-[#047857]">
                Ghi nhận thu tiền trực tiếp tại quầy
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="collect-method"
                    className="block text-[11.5px] font-semibold text-[#475569] mb-1"
                  >
                    Phương thức
                  </label>
                  <select
                    id="collect-method"
                    value={collectMethod}
                    onChange={e =>
                      setCollectMethod(e.target.value as 'CASH' | 'VIETQR')
                    }
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-semibold text-[#0F172A]"
                  >
                    <option value="CASH">Tiền mặt tại quầy</option>
                    <option value="VIETQR">Chuyển khoản / VietQR</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="collect-amount"
                    className="block text-[11.5px] font-semibold text-[#475569] mb-1"
                  >
                    Số tiền thu (VNĐ)
                  </label>
                  <input
                    id="collect-amount"
                    type="number"
                    min={1}
                    max={overview.remainingAmount}
                    value={collectAmount}
                    onChange={e => setCollectAmount(e.target.value)}
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-bold text-[#0F172A]"
                  />
                </div>
              </div>
              <input
                type="text"
                maxLength={300}
                value={collectNote}
                onChange={e => setCollectNote(e.target.value)}
                placeholder="Ghi chú (tùy chọn — VD: Khách trả tiền mặt phần còn lại)"
                className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  className="h-[34px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-[12px] font-semibold text-[#475569] cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => void handleCollectSubmit()}
                  className="h-[34px] rounded-lg bg-[#10B981] hover:bg-[#059669] px-4 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  {busyKey === 'collect' ? 'Đang lưu...' : 'Xác nhận đã thu'}
                </button>
              </div>
            </div>
          )}

          {/* Inline Refund Form */}
          {activePanel === 'refund' && (
            <div className="rounded-xl bg-white border border-[#FECACA] p-3.5 space-y-3">
              <p className="text-[13px] font-extrabold text-[#B91C1C]">
                Ghi nhận hoàn tiền cho khách (tối đa {formatVnd(overview.netPaid)})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="refund-method"
                    className="block text-[11.5px] font-semibold text-[#475569] mb-1"
                  >
                    Hình thức hoàn
                  </label>
                  <select
                    id="refund-method"
                    value={refundMethod}
                    onChange={e =>
                      setRefundMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-semibold text-[#0F172A]"
                  >
                    <option value="VIETQR">Chuyển khoản lại (VietQR)</option>
                    <option value="CASH">Hoàn tiền mặt tại quầy</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="refund-amount"
                    className="block text-[11.5px] font-semibold text-[#475569] mb-1"
                  >
                    Số tiền hoàn (VNĐ)
                  </label>
                  <input
                    id="refund-amount"
                    type="number"
                    min={1}
                    max={overview.netPaid}
                    value={refundAmount}
                    onChange={e => setRefundAmount(e.target.value)}
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-bold text-[#0F172A]"
                  />
                </div>
              </div>
              <input
                type="text"
                maxLength={300}
                value={refundReason}
                onChange={e => setRefundReason(e.target.value)}
                placeholder="Lý do hoàn tiền (VD: Khách hủy trước giờ quy định / Trời mưa)"
                className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  className="h-[34px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-[12px] font-semibold text-[#475569] cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => void handleRefundSubmit()}
                  className="h-[34px] rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] px-4 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  {busyKey === 'refund' ? 'Đang hoàn...' : 'Xác nhận hoàn tiền'}
                </button>
              </div>
            </div>
          )}

          {/* Transactions History */}
          {overview.payments.length > 0 && (
            <ul role="list" className="space-y-2">
              {overview.payments.map(payment => {
                const statusMeta = getPaymentRecordStatusMeta(payment.status);
                const isPending = payment.status === 'PENDING';
                const isRefund = payment.kind === 'REFUND';
                const isQrOpen = expandedQrId === payment.id && payment.qrCode;

                return (
                  <li
                    key={payment.id}
                    className="rounded-xl bg-white border border-[#E2E8F0] p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13px] font-extrabold text-[#0F172A]">
                            {getPaymentKindLabel(payment.kind)} ·{' '}
                            {getPaymentMethodLabel(payment.method)}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#64748B]">
                          {formatInstantVietnam(
                            payment.paidAt ?? payment.createdAt,
                            timezone,
                          )}
                          {payment.providerTxnRef
                            ? ` · Mã GD: ${payment.providerTxnRef}`
                            : ''}
                        </p>
                      </div>

                      <span
                        className={`text-[14px] font-extrabold ${
                          isRefund ? 'text-[#B91C1C]' : 'text-[#0F172A]'
                        }`}
                      >
                        {isRefund ? '−' : '+'}
                        {formatVnd(payment.amount)}
                      </span>
                    </div>

                    {isPending && (
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => void handleConfirmPending(payment)}
                          className="h-[32px] rounded-lg bg-[#329DD2] hover:bg-[#1E7EB0] px-3 text-[12px] font-bold text-white cursor-pointer disabled:opacity-60"
                        >
                          {busyKey === `confirm-${payment.id}`
                            ? 'Đang xác nhận...'
                            : 'Xác nhận đã nhận tiền'}
                        </button>

                        {payment.qrCode && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedQrId(prev =>
                                prev === payment.id ? null : payment.id,
                              )
                            }
                            className="h-[32px] rounded-lg border border-[#329DD2]/40 bg-[#EAF6FC] px-3 text-[12px] font-bold text-[#1E7EB0] cursor-pointer"
                          >
                            {isQrOpen ? 'Ẩn mã QR' : 'Hiện mã QR'}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => void handleCancelPending(payment)}
                          className="h-[32px] rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-2.5 text-[12px] font-semibold text-[#B91C1C] cursor-pointer disabled:opacity-60"
                        >
                          Hủy chờ
                        </button>
                      </div>
                    )}

                    {isQrOpen && payment.qrCode && (
                      <div className="pt-2 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center gap-3">
                        <div className="rounded-lg bg-white p-2 border border-[#E2E8F0] shrink-0">
                          <QRCode
                            value={payment.qrCode}
                            type="svg"
                            size={132}
                            bordered={false}
                            color="#0F172A"
                            bgColor="#FFFFFF"
                          />
                        </div>
                        <div className="text-[12px] text-[#475569] space-y-1">
                          <p className="font-bold text-[#0F172A]">
                            Đưa khách quét mã VietQR ({formatVnd(payment.amount)})
                          </p>
                          {payment.bankShortName && payment.bankAccountNo && (
                            <p>
                              {payment.bankShortName} ·{' '}
                              <strong>{payment.bankAccountNo}</strong>
                            </p>
                          )}
                          {payment.transferContent && (
                            <p>
                              Nội dung:{' '}
                              <code className="rounded bg-[#EAF6FC] px-1.5 py-0.5 font-mono font-bold text-[#1E7EB0]">
                                {payment.transferContent}
                              </code>
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
