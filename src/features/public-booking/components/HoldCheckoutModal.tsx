'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import { publicPaymentApi } from '@/features/payment/api/paymentApi';
import { VietQrPaymentStep } from '@/features/payment/components/VietQrPaymentStep';
import { PaymentResponse } from '@/features/payment/types';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import { useUserStore } from '@/stores/userStore';
import { publicBookingClientApi } from '../api/publicVenueClientApi';
import { BookingConfirmResponse, BookingHoldResponse } from '../types';
import {
  formatCountdownSeconds,
  formatIsoDateVietnamese,
} from '../utils/publicBookingHelpers';
import { BookingTicketCard } from './BookingTicketCard';

interface HoldCheckoutFormValues {
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  participants: string;
  note: string;
}

const checkoutSchema: yup.ObjectSchema<HoldCheckoutFormValues> = yup.object({
  guestName: yup
    .string()
    .trim()
    .required('Vui lòng nhập họ tên người đặt')
    .max(120, 'Họ tên tối đa 120 ký tự'),
  guestPhone: yup
    .string()
    .trim()
    .required('Vui lòng nhập số điện thoại liên hệ')
    .matches(/^[0-9+\-\s()]{8,20}$/, 'Số điện thoại không đúng định dạng'),
  guestEmail: yup
    .string()
    .trim()
    .email('Email không đúng định dạng')
    .max(255, 'Email tối đa 255 ký tự')
    .default(''),
  participants: yup
    .string()
    .trim()
    .test('valid-participants', 'Số người phải là số nguyên lớn hơn 0', val => {
      if (!val) return true;
      const n = Number(val);
      return Number.isInteger(n) && n >= 1 && n <= 500;
    })
    .default(''),
  note: yup
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .default(''),
});

interface HoldCheckoutModalProps {
  hold: BookingHoldResponse;
  maxCapacity: number | null;
  onReleasedOrExpired: () => void;
  onConfirmedClose: () => void;
}

export function HoldCheckoutModal({
  hold,
  maxCapacity,
  onReleasedOrExpired,
  onConfirmedClose,
}: HoldCheckoutModalProps) {
  const user = useUserStore(state => state.user);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    Math.max(
      0,
      Math.floor((new Date(hold.holdExpiresAt).getTime() - Date.now()) / 1000),
    ),
  );
  const [confirmedResult, setConfirmedResult] =
    useState<BookingConfirmResponse | null>(null);
  const [activePayment, setActivePayment] = useState<PaymentResponse | null>(
    null,
  );
  const [selectedPayKind, setSelectedPayKind] = useState<'DEPOSIT' | 'FULL'>(
    hold.depositRequired > 0 ? 'DEPOSIT' : 'FULL',
  );
  const [forcedDepositAmount, setForcedDepositAmount] = useState<number | null>(
    null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isBlockedByVenue, setIsBlockedByVenue] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);

  const effectiveDepositRequired = forcedDepositAmount ?? hold.depositRequired;
  const effectiveDepositPercent =
    forcedDepositAmount != null && hold.priceTotal > 0
      ? Math.round((forcedDepositAmount / hold.priceTotal) * 100)
      : hold.depositPercent;
  const requiresDeposit = effectiveDepositRequired > 0;
  const isExpired = !confirmedResult && remainingSeconds <= 0;

  useEffect(() => {
    if (confirmedResult) return undefined;
    const tick = () => {
      const next = Math.max(
        0,
        Math.floor(
          (new Date(hold.holdExpiresAt).getTime() - Date.now()) / 1000,
        ),
      );
      setRemainingSeconds(next);
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [confirmedResult, hold.holdExpiresAt]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<HoldCheckoutFormValues>({
    resolver: yupResolver(checkoutSchema),
    defaultValues: {
      guestName: user?.fullName ?? '',
      guestPhone: user?.phone ?? '',
      guestEmail: user?.email ?? '',
      participants: '',
      note: '',
    },
  });

  const handleConfirm = async (values: HoldCheckoutFormValues) => {
    if (isExpired) return;
    setSubmitError(null);

    const parsedParticipants = values.participants.trim()
      ? Number(values.participants.trim())
      : undefined;

    if (
      parsedParticipants != null &&
      maxCapacity != null &&
      parsedParticipants > maxCapacity
    ) {
      setSubmitError(
        `Số người tham gia (${parsedParticipants}) vượt quá sức chứa tối đa (${maxCapacity} người).`,
      );
      return;
    }

    try {
      if (requiresDeposit) {
        const payment = await publicPaymentApi.initializePublicPayment(
          hold.id,
          {
            holdToken: hold.holdToken,
            method: 'VIETQR',
            kind: selectedPayKind,
            guestName: values.guestName.trim(),
            guestPhone: values.guestPhone.trim(),
            guestEmail: values.guestEmail.trim() || undefined,
            participants: parsedParticipants,
            note: values.note.trim() || undefined,
          },
        );
        setActivePayment(payment);
      } else {
        const response = await publicBookingClientApi.confirmBooking(hold.id, {
          holdToken: hold.holdToken,
          guestName: values.guestName.trim(),
          guestPhone: values.guestPhone.trim(),
          guestEmail: values.guestEmail.trim() || undefined,
          participants: parsedParticipants,
          note: values.note.trim() || undefined,
        });
        setConfirmedResult(response);
      }
    } catch (error) {
      if (error instanceof ApiError && error.code === 'HOLD_EXPIRED') {
        setRemainingSeconds(0);
      } else if (error instanceof ApiError && error.code === 'CUSTOMER_BLOCKED') {
        setIsBlockedByVenue(true);
        setSubmitError(error.message);
        return;
      } else if (
        error instanceof ApiError &&
        error.code === 'DEPOSIT_PAYMENT_REQUIRED' &&
        !requiresDeposit
      ) {
        // Guest matched a tenant REQUIRE_DEPOSIT flag on a 0%-deposit venue -> auto-switch to VietQR deposit!
        try {
          const forcedPayment = await publicPaymentApi.initializePublicPayment(
            hold.id,
            {
              holdToken: hold.holdToken,
              method: 'VIETQR',
              kind: 'DEPOSIT',
              guestName: values.guestName.trim(),
              guestPhone: values.guestPhone.trim(),
              guestEmail: values.guestEmail.trim() || undefined,
              participants: parsedParticipants,
              note: values.note.trim() || undefined,
            },
          );
          setForcedDepositAmount(forcedPayment.amount);
          setSelectedPayKind('DEPOSIT');
          setActivePayment(forcedPayment);
          return;
        } catch (payErr) {
          setSubmitError(
            payErr instanceof ApiError
              ? payErr.message
              : error.message,
          );
          return;
        }
      }
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : requiresDeposit
            ? 'Không thể khởi tạo mã thanh toán VietQR lúc này. Vui lòng thử lại.'
            : 'Không thể xác nhận đặt chỗ lúc này. Vui lòng thử lại.',
      );
    }
  };

  const handleReleaseAndClose = async () => {
    setIsReleasing(true);
    try {
      if (!isExpired) {
        await publicBookingClientApi.releaseHold(hold.id, hold.holdToken);
      }
    } catch {
      // Even if hold already expired or was released, refresh availability on close
    } finally {
      setIsReleasing(false);
      onReleasedOrExpired();
    }
  };

  const getInputClass = (hasError?: boolean) =>
    `w-full h-[42px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
      hasError
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
        : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
    }`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hold-checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-[760px] max-h-[92vh] overflow-y-auto rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shadow-2xl">
        {confirmedResult ? (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-[12px] font-bold text-[#059669]">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  Đặt chỗ thành công
                </span>
                <h2
                  id="hold-checkout-title"
                  className="mt-2 text-[22px] font-extrabold text-[#0F172A]"
                >
                  Vé đặt chỗ của bạn đã sẵn sàng
                </h2>
              </div>
              <button
                type="button"
                onClick={onConfirmedClose}
                className="h-[38px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-4 text-[13px] font-bold text-[#0F172A] cursor-pointer"
              >
                Đóng &amp; xem lại lịch
              </button>
            </div>

            <BookingTicketCard
              booking={confirmedResult.booking}
              manageToken={confirmedResult.manageToken}
            />
          </div>
        ) : (
          <div>
            {/* Header + Live Countdown */}
            <div className="bg-white border-b border-[#E2E8F0] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#1E7EB0]">
                  Hoàn tất thông tin đặt chỗ
                </p>
                <h2
                  id="hold-checkout-title"
                  className="text-[19px] sm:text-[21px] font-extrabold text-[#0F172A]"
                >
                  {hold.venueName} · {hold.resourceName}
                </h2>
              </div>

              <div
                aria-live="polite"
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 ${
                  isExpired
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                    : remainingSeconds <= 120
                      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                      : 'border-[#BAE6FD] bg-[#EAF6FC] text-[#1E7EB0]'
                }`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="6.2"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M8 4.6V8.2L10.4 9.6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-[12.5px] font-semibold">
                  {isExpired ? 'Hết thời gian giữ chỗ' : 'Giữ chỗ còn:'}
                </span>
                {!isExpired && (
                  <span className="font-mono text-[15px] font-extrabold">
                    {formatCountdownSeconds(remainingSeconds)}
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Held Slot Summary Bar */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[16px] font-extrabold text-[#0F172A]">
                    {toShortTime(hold.startTime)} – {toShortTime(hold.endTime)}
                  </p>
                  <p className="text-[12.5px] text-[#475569]">
                    {formatIsoDateVietnamese(hold.date)} · {hold.durationMinutes}{' '}
                    phút · Mã tạm: <strong>{hold.code}</strong>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[19px] font-extrabold text-[#0F172A]">
                    {formatVnd(hold.priceTotal)}
                  </p>
                  <p className="text-[12px] font-semibold text-[#1E7EB0]">
                    {effectiveDepositRequired > 0
                      ? `Cọc ${effectiveDepositPercent}%: ${formatVnd(effectiveDepositRequired)}`
                      : 'Miễn cọc (0đ)'}
                  </p>
                </div>
              </div>

              {isBlockedByVenue ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center space-y-3"
                >
                  <h3 className="text-[17px] font-extrabold text-[#B91C1C]">
                    Không thể hoàn tất đặt chỗ tại cơ sở này
                  </h3>
                  <p className="text-[13.5px] text-[#7F1D1D]">
                    {submitError ||
                      'Thông tin liên hệ này đang bị hạn chế đặt chỗ tại cơ sở. Vui lòng liên hệ trực tiếp hotline cơ sở để được hỗ trợ.'}
                  </p>
                  <button
                    type="button"
                    onClick={onReleasedOrExpired}
                    className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white cursor-pointer"
                  >
                    Quay lại trang cơ sở
                  </button>
                </div>
              ) : isExpired ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center space-y-3"
                >
                  <h3 className="text-[17px] font-extrabold text-[#B91C1C]">
                    Phiên giữ chỗ tạm {hold.holdMinutes} phút đã hết hạn
                  </h3>
                  <p className="text-[13.5px] text-[#7F1D1D]">
                    Khung giờ đã được nhả lại để người khác có thể đặt. Bạn hãy quay lại chọn khung giờ còn trống nhé.
                  </p>
                  <button
                    type="button"
                    onClick={onReleasedOrExpired}
                    className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white cursor-pointer"
                  >
                    Quay lại chọn khung giờ
                  </button>
                </div>
              ) : activePayment ? (
                <VietQrPaymentStep
                  bookingId={hold.id}
                  holdToken={hold.holdToken}
                  payment={activePayment}
                  isExpired={isExpired}
                  isReleasing={isReleasing}
                  onConfirmed={result => {
                    setActivePayment(null);
                    setConfirmedResult(result);
                  }}
                  onBackToContact={() => setActivePayment(null)}
                  onReleaseAndClose={() => void handleReleaseAndClose()}
                />
              ) : (
                <form
                  onSubmit={handleSubmit(handleConfirm)}
                  noValidate
                  className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4"
                >
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="checkout-guest-name"
                        className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                      >
                        Họ và tên <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="checkout-guest-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Nguyễn Văn A"
                        {...register('guestName')}
                        className={getInputClass(Boolean(errors.guestName))}
                      />
                      {errors.guestName && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
                        >
                          {errors.guestName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-guest-phone"
                        className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                      >
                        Số điện thoại <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="checkout-guest-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="0901 234 567"
                        {...register('guestPhone')}
                        className={getInputClass(Boolean(errors.guestPhone))}
                      />
                      {errors.guestPhone && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
                        >
                          {errors.guestPhone.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-guest-email"
                        className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                      >
                        Email nhận thông tin vé (tùy chọn)
                      </label>
                      <input
                        id="checkout-guest-email"
                        type="email"
                        autoComplete="email"
                        placeholder="ban@example.com"
                        {...register('guestEmail')}
                        className={getInputClass(Boolean(errors.guestEmail))}
                      />
                      {errors.guestEmail && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
                        >
                          {errors.guestEmail.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-participants"
                        className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                      >
                        Số người tham gia
                        {maxCapacity != null ? ` (tối đa ${maxCapacity})` : ''}
                      </label>
                      <input
                        id="checkout-participants"
                        type="number"
                        min={1}
                        max={maxCapacity ?? 500}
                        placeholder="Ví dụ: 4"
                        {...register('participants')}
                        className={getInputClass(Boolean(errors.participants))}
                      />
                      {errors.participants && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
                        >
                          {errors.participants.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-note"
                      className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
                    >
                      Ghi chú cho chủ cơ sở (tùy chọn)
                    </label>
                    <textarea
                      id="checkout-note"
                      rows={2}
                      placeholder="Ví dụ: Cần thuê thêm 2 vợt cầu lông, đến sớm 10 phút..."
                      {...register('note')}
                      className="w-full rounded-xl px-3.5 py-2.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
                    />
                  </div>

                  {requiresDeposit && (
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        Chọn mức thanh toán qua VietQR
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedPayKind('DEPOSIT')}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            selectedPayKind === 'DEPOSIT'
                              ? 'border-[#329DD2] bg-[#EAF6FC]/80 shadow-2xs'
                              : 'border-[#CBD5E1] bg-white hover:border-[#329DD2]/60'
                          }`}
                        >
                          <p className="text-[13px] font-extrabold text-[#0F172A]">
                            Đặt cọc {effectiveDepositPercent}%
                          </p>
                          <p className="text-[14px] font-extrabold text-[#1E7EB0]">
                            {formatVnd(effectiveDepositRequired)}
                          </p>
                          <p className="text-[11.5px] text-[#64748B]">
                            Phần còn lại thanh toán tại sân
                          </p>
                        </button>

                        {effectiveDepositRequired < hold.priceTotal && (
                          <button
                            type="button"
                            onClick={() => setSelectedPayKind('FULL')}
                            className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                              selectedPayKind === 'FULL'
                                ? 'border-[#329DD2] bg-[#EAF6FC]/80 shadow-2xs'
                                : 'border-[#CBD5E1] bg-white hover:border-[#329DD2]/60'
                            }`}
                          >
                            <p className="text-[13px] font-extrabold text-[#0F172A]">
                              Thanh toán toàn bộ 100%
                            </p>
                            <p className="text-[14px] font-extrabold text-[#1E7EB0]">
                              {formatVnd(hold.priceTotal)}
                            </p>
                            <p className="text-[11.5px] text-[#64748B]">
                              Không cần thanh toán thêm tại quầy
                            </p>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={isReleasing || isSubmitting}
                      onClick={handleReleaseAndClose}
                      className="h-[44px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer disabled:opacity-60"
                    >
                      {isReleasing
                        ? 'Đang hủy giữ chỗ...'
                        : 'Hủy giữ chỗ & chọn lại'}
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting || isReleasing}
                      className="h-[46px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting
                        ? requiresDeposit
                          ? 'Đang tạo mã VietQR...'
                          : 'Đang xác nhận...'
                        : requiresDeposit
                          ? `Tiếp tục thanh toán VietQR · ${formatVnd(
                              selectedPayKind === 'FULL'
                                ? hold.priceTotal
                                : effectiveDepositRequired,
                            )}`
                          : `Xác nhận đặt chỗ · ${formatVnd(hold.priceTotal)}`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
