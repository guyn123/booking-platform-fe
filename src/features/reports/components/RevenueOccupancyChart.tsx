'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { DailyReportPoint } from '../types';

interface RevenueOccupancyChartProps {
  dailySeries: DailyReportPoint[];
}

type ChartMetric = 'revenue' | 'occupancy';

function formatShortDay(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function RevenueOccupancyChart({
  dailySeries,
}: RevenueOccupancyChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxRevenue = Math.max(
    1,
    ...dailySeries.map((d) => Math.max(d.netRevenueCollected, d.grossBookingValue)),
  );

  const activePoint =
    hoveredIdx != null && dailySeries[hoveredIdx]
      ? dailySeries[hoveredIdx]
      : null;

  const labelStep =
    dailySeries.length <= 10 ? 1 : dailySeries.length <= 21 ? 2 : 5;

  return (
    <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[15.5px] font-extrabold text-[#0F172A]">
            Diễn biến theo ngày
          </h3>
          <p className="text-[12.5px] text-[#64748B]">
            {activePoint
              ? `${formatShortDay(activePoint.date)}: ${formatVnd(activePoint.netRevenueCollected)} thực thu · ${activePoint.bookingCount} đơn · lấp đầy ${activePoint.occupancyRatePercent.toFixed(1)}%`
              : 'Di chuột hoặc chạm vào từng cột để xem chi tiết ngày'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chọn chỉ số biểu đồ"
          className="inline-flex rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'revenue'}
            onClick={() => setMetric('revenue')}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer',
              metric === 'revenue'
                ? 'bg-[#329DD2] text-white'
                : 'text-[#475569] hover:text-[#0F172A]',
            )}
          >
            Doanh thu thực thu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'occupancy'}
            onClick={() => setMetric('occupancy')}
            className={clsx(
              'rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer',
              metric === 'occupancy'
                ? 'bg-[#329DD2] text-white'
                : 'text-[#475569] hover:text-[#0F172A]',
            )}
          >
            Tỷ lệ lấp đầy (%)
          </button>
        </div>
      </div>

      {dailySeries.length === 0 ? (
        <div className="py-12 text-center text-[13.5px] text-[#64748B]">
          Chưa có dữ liệu trong khoảng ngày này.
        </div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div
            className="flex items-end gap-1.5 h-[200px] pt-4 px-1 border-b border-[#E2E8F0]"
            style={{
              minWidth: `${Math.max(420, dailySeries.length * 18)}px`,
            }}
          >
            {dailySeries.map((point, idx) => {
              const heightPct =
                metric === 'revenue'
                  ? Math.round((point.netRevenueCollected / maxRevenue) * 100)
                  : Math.round(point.occupancyRatePercent);
              const barHeight = Math.max(heightPct, point.bookingCount > 0 ? 4 : 2);
              const isHovered = hoveredIdx === idx;
              const isZero =
                metric === 'revenue'
                  ? point.netRevenueCollected === 0
                  : point.occupancyRatePercent === 0;

              return (
                <button
                  key={point.date}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`Ngày ${formatShortDay(point.date)}: thực thu ${formatVnd(point.netRevenueCollected)}, lấp đầy ${point.occupancyRatePercent.toFixed(1)}%, ${point.bookingCount} đơn`}
                  className="group flex-1 h-full flex flex-col justify-end items-center focus:outline-none cursor-pointer"
                >
                  <div
                    className={clsx(
                      'w-full max-w-[28px] rounded-t-md transition-all duration-150',
                      isZero
                        ? 'bg-[#E2E8F0]'
                        : metric === 'revenue'
                          ? isHovered
                            ? 'bg-[#059669]'
                            : 'bg-[#10B981]'
                          : isHovered
                            ? 'bg-[#1E7EB0]'
                            : 'bg-[#329DD2]',
                    )}
                    style={{ height: `${barHeight}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div
            className="flex items-center gap-1.5 px-3 pt-2"
            style={{
              minWidth: `${Math.max(420, dailySeries.length * 18)}px`,
            }}
          >
            {dailySeries.map((point, idx) => {
              const showLabel =
                idx === 0 ||
                idx === dailySeries.length - 1 ||
                (idx % labelStep === 0 && dailySeries.length - 1 - idx >= 2);
              return (
                <div
                  key={point.date}
                  className="flex-1 flex justify-center overflow-visible"
                >
                  {showLabel && (
                    <span className="text-[10.5px] font-semibold text-[#64748B] whitespace-nowrap">
                      {formatShortDay(point.date)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
