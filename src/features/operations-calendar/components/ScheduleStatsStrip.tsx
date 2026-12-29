'use client';

import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { ScheduleStatsSummary } from '../types';

interface ScheduleStatsStripProps {
  stats: ScheduleStatsSummary;
}

export function ScheduleStatsStrip({ stats }: ScheduleStatsStripProps) {
  const waitingArrival = Math.max(
    0,
    stats.confirmedCount - (stats.checkedInCount - stats.completedCount),
  );

  return (
    <div
      aria-label="Thống kê vận hành trong ngày"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3"
    >
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
        <p className="text-[12px] font-bold text-[#64748B]">Đơn hoạt động</p>
        <p className="mt-1 text-[24px] font-extrabold tracking-tight text-[#0F172A]">
          {stats.totalActiveBookings}
        </p>
        <p className="mt-0.5 text-[12px] text-[#475569]">
          {stats.heldCount > 0
            ? `${stats.confirmedCount + stats.completedCount} chính thức · ${stats.heldCount} giữ chỗ`
            : `${stats.cancelledCount} đơn đã hủy`}
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
        <p className="text-[12px] font-bold text-[#64748B]">Đã check-in</p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-[24px] font-extrabold tracking-tight text-[#059669]">
            {stats.checkedInCount}
          </span>
          <span className="text-[13px] font-semibold text-[#64748B]">
            / {stats.confirmedCount + stats.completedCount}
          </span>
        </div>
        <p className="mt-0.5 text-[12px] text-[#475569]">
          {waitingArrival > 0
            ? `Còn ${waitingArrival} đơn chờ khách đến`
            : 'Tất cả đơn xác nhận đã đến'}
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
        <p className="text-[12px] font-bold text-[#64748B]">Hoàn tất</p>
        <p className="mt-1 text-[24px] font-extrabold tracking-tight text-[#1E7EB0]">
          {stats.completedCount}
        </p>
        <p className="mt-0.5 text-[12px] text-[#475569]">
          Đã kết thúc khung giờ chơi
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
        <p className="text-[12px] font-bold text-[#64748B]">Doanh thu dự kiến</p>
        <p className="mt-1 text-[22px] sm:text-[24px] font-extrabold tracking-tight text-[#0F172A] truncate">
          {formatVnd(stats.expectedRevenue)}
        </p>
        <p className="mt-0.5 text-[12px] text-[#475569]">
          Tính từ đơn xác nhận &amp; hoàn tất
        </p>
      </div>
    </div>
  );
}
