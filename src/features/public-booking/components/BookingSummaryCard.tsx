'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/api/Fetcher';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import { publicVenueClientApi } from '../api/publicVenueClientApi';
import {
  PublicPriceQuoteResponse,
  ResourceAvailabilityResponse,
} from '../types';
import { formatIsoDateVietnamese } from '../utils/publicBookingHelpers';

interface BookingSummaryCardProps {
  slug: string;
  date: string;
  resource: ResourceAvailabilityResponse | null;
  selectedIndices: number[];
  isCreatingHold: boolean;
  holdError: string | null;
  holdRequiresLogin: boolean;
  onRequestHold: (startTime: string, endTime: string) => void;
  onClearSelection: () => void;
}

export function BookingSummaryCard({
  slug,
  date,
  resource,
  selectedIndices,
  isCreatingHold,
  holdError,
  holdRequiresLogin,
  onRequestHold,
  onClearSelection,
}: BookingSummaryCardProps) {
  const [quote, setQuote] = useState<PublicPriceQuoteResponse | null>(null);
  const [isQuoting, setIsQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const sortedIndices = [...selectedIndices].sort((a, b) => a - b);
  const selectedSlots = resource
    ? sortedIndices
        .map(idx => resource.slots[idx])
        .filter((slot): slot is NonNullable<typeof slot> => Boolean(slot))
    : [];

  const firstSlot = selectedSlots[0] ?? null;
  const lastSlot = selectedSlots[selectedSlots.length - 1] ?? null;
  const startTime = firstSlot ? toShortTime(firstSlot.startTime) : null;
  const endTime = lastSlot ? toShortTime(lastSlot.endTime) : null;
  const resourceId = resource?.resourceId ?? null;

  useEffect(() => {
    if (!resourceId || !startTime || !endTime) {
      setQuote(null);
      setQuoteError(null);
      setIsQuoting(false);
      return;
    }

    let cancelled = false;
    setIsQuoting(true);
    setQuoteError(null);

    publicVenueClientApi
      .quotePrice(slug, {
        resourceId,
        date,
        startTime,
        endTime,
      })
      .then(result => {
        if (!cancelled) {
          setQuote(result);
        }
      })
      .catch(error => {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(
            error instanceof ApiError
              ? error.message
              : 'Không thể tải bảng tách giá chi tiết lúc này.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsQuoting(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [date, endTime, resourceId, slug, startTime]);

  const policy = resource?.policy ?? null;
  const fallbackDuration = selectedSlots.reduce(
    (sum, slot) => sum + slot.durationMinutes,
    0,
  );
  const fallbackTotal = selectedSlots.reduce(
    (sum, slot) => sum + (slot.price ?? 0),
    0,
  );
  const fallbackDeposit = policy
    ? Math.round((fallbackTotal * policy.depositPercent) / 100)
    : 0;

  const totalMinutes = quote?.totalDurationMinutes ?? fallbackDuration;
  const priceTotal = quote?.priceTotal ?? fallbackTotal;
  const depositRequired = quote?.depositRequired ?? fallbackDeposit;
  const depositPercent = quote?.depositPercent ?? policy?.depositPercent ?? 0;

  let durationPolicyError: string | null = null;
  if (selectedSlots.length > 0 && policy) {
    if (
      policy.minDurationMinutes != null &&
      totalMinutes < policy.minDurationMinutes
    ) {
      durationPolicyError = `Thời lượng đặt tối thiểu cho loại này là ${policy.minDurationMinutes} phút (hiện chọn ${totalMinutes} phút).`;
    } else if (
      policy.maxDurationMinutes != null &&
      totalMinutes > policy.maxDurationMinutes
    ) {
      durationPolicyError = `Thời lượng đặt tối đa mỗi lượt là ${policy.maxDurationMinutes} phút (hiện chọn ${totalMinutes} phút).`;
    }
  }

  return (
    <aside
      id="tom-tat-dat-cho"
      aria-label="Tóm tắt đặt chỗ và tạm tính giá"
      className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-5 lg:sticky lg:top-[84px]"
    >
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#E2E8F0]">
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
            Tóm tắt lượt đặt chỗ
          </p>
          <h3 className="mt-0.5 text-[17px] font-extrabold text-[#0F172A]">
            {resource?.name ?? 'Chưa chọn sân/phòng'}
          </h3>
        </div>
        {selectedSlots.length > 0 && (
          <button
            type="button"
            onClick={onClearSelection}
            className="text-[12.5px] font-semibold text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
          >
            Bỏ chọn
          </button>
        )}
      </div>

      {holdError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[12.5px] font-semibold text-[#B91C1C] space-y-2"
        >
          <p>{holdError}</p>
          {holdRequiresLogin && (
            <Link
              href={`/login?next=/${encodeURIComponent(slug)}`}
              className="inline-flex h-[34px] items-center justify-center rounded-lg bg-[#329DD2] hover:bg-[#1E7EB0] px-3.5 text-[12px] font-bold text-white transition-colors"
            >
              Đăng nhập để tiếp tục
            </Link>
          )}
        </div>
      )}

      {selectedSlots.length === 0 ? (
        <div className="rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] p-5 text-center space-y-1.5">
          <p className="text-[14px] font-bold text-[#0F172A]">
            Chưa chọn khung giờ
          </p>
          <p className="text-[12.5px] leading-relaxed text-[#64748B]">
            Chạm vào các ô <strong>Còn trống</strong> ở lưới lịch bên cạnh để xem tạm tính giá chi tiết và tiền cọc.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Selected Time Window */}
          <div className="rounded-xl bg-[#EAF6FC]/70 border border-[#329DD2]/30 p-3.5">
            <p className="text-[16px] font-extrabold text-[#0F172A]">
              {startTime} – {endTime}
            </p>
            <p className="mt-0.5 text-[12.5px] font-medium text-[#1E7EB0]">
              {formatIsoDateVietnamese(date)} · {totalMinutes} phút (
              {selectedSlots.length} khung)
            </p>
          </div>

          {/* Itemized Price Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                Chi tiết bảng giá
              </span>
              {isQuoting && (
                <span className="text-[11.5px] font-semibold text-[#1E7EB0]">
                  Đang tính...
                </span>
              )}
            </div>

            {quoteError ? (
              <p className="text-[12px] font-medium text-[#B45309]">
                {quoteError} (Đang hiển thị tổng cộng từ từng khung giờ.)
              </p>
            ) : quote && quote.priceBreakdown.length > 0 ? (
              <ul className="divide-y divide-[#E2E8F0] text-[13px]">
                {quote.priceBreakdown.map((seg, idx) => (
                  <li
                    key={`${seg.ruleId}-${idx}`}
                    className="py-2 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {seg.ruleName}
                      </p>
                      <p className="text-[11.5px] text-[#64748B]">
                        {toShortTime(seg.startTime)} – {toShortTime(seg.endTime)}{' '}
                        ({seg.durationMinutes}p · {formatVnd(seg.pricePerHour)}/h)
                      </p>
                    </div>
                    <span className="font-bold text-[#0F172A] shrink-0">
                      {formatVnd(seg.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center justify-between text-[13px] py-1">
                <span className="text-[#475569]">
                  {selectedSlots.length} khung giờ đã chọn
                </span>
                <span className="font-bold text-[#0F172A]">
                  {formatVnd(priceTotal)}
                </span>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-[#0F172A]">
                Tổng tạm tính
              </span>
              <span className="text-[21px] font-extrabold text-[#0F172A]">
                {formatVnd(priceTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#475569]">
                {depositPercent > 0
                  ? `Đặt cọc giữ chỗ (${depositPercent}%)`
                  : 'Tiền đặt cọc'}
              </span>
              <span
                className={`font-bold ${
                  depositRequired > 0 ? 'text-[#1E7EB0]' : 'text-[#059669]'
                }`}
              >
                {depositRequired > 0
                  ? formatVnd(depositRequired)
                  : 'Miễn cọc (0đ)'}
              </span>
            </div>
          </div>

          {durationPolicyError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#B91C1C]"
            >
              {durationPolicyError}
            </div>
          )}

          <button
            type="button"
            disabled={
              Boolean(durationPolicyError) ||
              isQuoting ||
              isCreatingHold ||
              !startTime ||
              !endTime
            }
            onClick={() => {
              if (startTime && endTime) {
                onRequestHold(startTime, endTime);
              }
            }}
            className="w-full h-[46px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-55 disabled:hover:translate-y-0 disabled:cursor-not-allowed"
          >
            {isCreatingHold
              ? 'Đang giữ chỗ...'
              : `Giữ chỗ trong ${policy?.holdMinutes ?? 10} phút`}
          </button>
        </div>
      )}

      {/* Policy Summary */}
      {policy && (
        <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-[12px] text-[#475569]">
          <p className="font-bold uppercase tracking-wider text-[11px] text-[#64748B]">
            Chính sách áp dụng
          </p>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#329DD2]" aria-hidden="true" />
              <span>Giữ chỗ tạm trong {policy.holdMinutes} phút để xác nhận.</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              <span>
                {policy.freeCancelHours > 0
                  ? `Miễn phí hủy trước giờ chơi ${policy.freeCancelHours} giờ.`
                  : 'Hỗ trợ hủy linh hoạt theo quy định cơ sở.'}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#329DD2]" aria-hidden="true" />
              <span>Đặt trước tối đa {policy.maxAdvanceDays} ngày.</span>
            </li>
            {policy.requireLogin && (
              <li className="flex items-center gap-2 font-semibold text-[#1E7EB0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1E7EB0]" aria-hidden="true" />
                <span>Cơ sở yêu cầu đăng nhập tài khoản khi chốt đơn.</span>
              </li>
            )}
          </ul>
        </div>
      )}
    </aside>
  );
}
