'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import { ResourceResponse } from '@/features/resource/types';
import { pricingRuleApi } from '../api/pricingPolicyApi';
import { PriceCalculationResult } from '../types';
import {
  formatVnd,
  getTodayIsoDate,
  toShortTime,
} from '../utils/pricingHelpers';

interface PricePreviewCardProps {
  venueId: string;
  resources: ResourceResponse[];
}

export function PricePreviewCard({
  venueId,
  resources,
}: PricePreviewCardProps) {
  const [resourceId, setResourceId] = useState<string>(
    () => resources[0]?.id ?? '',
  );
  const [date, setDate] = useState<string>(() => getTodayIsoDate());
  const [startTime, setStartTime] = useState<string>('16:00');
  const [endTime, setEndTime] = useState<string>('18:30');
  const [result, setResult] = useState<PriceCalculationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (
      resources.length > 0 &&
      !resources.some(r => r.id === resourceId)
    ) {
      setResourceId(resources[0].id);
    }
  }, [resourceId, resources]);

  const handleCalculate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!resourceId) return;
    setErrorMsg(null);
    setResult(null);
    setIsLoading(true);
    try {
      const calc = await pricingRuleApi.preview(venueId, {
        resourceId,
        date,
        startTime,
        endTime,
      });
      setResult(calc);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'Không thể tính thử giá lúc này.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (resources.length === 0) {
    return (
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 text-[13.5px] text-[#475569]">
        Thêm ít nhất một sân/phòng ở tab <strong>Sân / Phòng</strong> để dùng công cụ tính thử giá &amp; tiền cọc.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] px-3 py-1 text-[11.5px] font-bold text-[#1E7EB0]">
          Kiểm tra bảng giá trực tiếp
        </span>
        <h3 className="mt-2 text-[16px] font-extrabold text-[#0F172A]">
          Tính thử giá &amp; tiền cọc cho một ca đặt
        </h3>
      </div>

      <form
        onSubmit={handleCalculate}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_auto] gap-3 items-end"
      >
        <div>
          <label
            htmlFor="preview-resource"
            className="block text-[12px] font-semibold text-[#475569] mb-1"
          >
            Sân / Phòng
          </label>
          <select
            id="preview-resource"
            value={resourceId}
            onChange={e => setResourceId(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2] cursor-pointer"
          >
            {resources.map(r => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.resourceTypeName ? ` · ${r.resourceTypeName}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="preview-date"
            className="block text-[12px] font-semibold text-[#475569] mb-1"
          >
            Ngày đặt
          </label>
          <input
            id="preview-date"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>

        <div>
          <label
            htmlFor="preview-start"
            className="block text-[12px] font-semibold text-[#475569] mb-1"
          >
            Từ giờ
          </label>
          <input
            id="preview-start"
            type="time"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>

        <div>
          <label
            htmlFor="preview-end"
            className="block text-[12px] font-semibold text-[#475569] mb-1"
          >
            Đến giờ
          </label>
          <input
            id="preview-end"
            type="time"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="h-[42px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {isLoading ? 'Đang tính...' : 'Tính thử giá'}
        </button>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {result && (
        <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="block text-[11.5px] text-[#64748B]">
                Tổng thời lượng
              </span>
              <span className="text-[16px] font-extrabold text-[#0F172A]">
                {result.totalDurationMinutes} phút
              </span>
            </div>
            <div>
              <span className="block text-[11.5px] text-[#64748B]">
                Tổng tiền dự kiến
              </span>
              <span className="text-[18px] font-extrabold text-[#0F172A]">
                {formatVnd(result.priceTotal)}
              </span>
            </div>
            <div>
              <span className="block text-[11.5px] text-[#64748B]">
                Tiền cọc ({result.depositPercent}%)
              </span>
              <span className="text-[18px] font-extrabold text-[#1E7EB0]">
                {formatVnd(result.depositRequired)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
              Chi tiết tách khung giá
            </p>
            <ul className="divide-y divide-[#E2E8F0] text-[13px]">
              {result.priceBreakdown.map((seg, idx) => (
                <li
                  key={`${seg.ruleId}-${idx}`}
                  className="py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-[#0F172A]">
                      {seg.ruleName}
                    </span>
                    <span className="ml-2 text-[#64748B]">
                      {toShortTime(seg.startTime)} – {toShortTime(seg.endTime)} (
                      {seg.durationMinutes}p · {formatVnd(seg.pricePerHour)}/h)
                    </span>
                  </div>
                  <span className="font-bold text-[#0F172A]">
                    {formatVnd(seg.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
