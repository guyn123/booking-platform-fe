'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { ownerReportApi } from '../api/reportApi';
import {
  OwnerPlanOverviewResponse,
  OwnerReportOverviewResponse,
} from '../types';
import { PlanUpgradePaywall } from './PlanUpgradePaywall';
import { RevenueOccupancyChart } from './RevenueOccupancyChart';

interface VenueReportsPanelProps {
  venueId: string;
  venueName: string;
  totalVenueCount: number;
}

type DatePreset = '7d' | '30d' | 'month' | 'custom';

function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPresetRange(preset: Exclude<DatePreset, 'custom'>): {
  from: string;
  to: string;
} {
  const now = new Date();
  const to = toLocalIsoDate(now);
  if (preset === '7d') {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    return { from: toLocalIsoDate(start), to };
  }
  if (preset === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: toLocalIsoDate(start), to };
  }
  const start = new Date(now);
  start.setDate(start.getDate() - 29);
  return { from: toLocalIsoDate(start), to };
}

function formatHoursFromMinutes(minutes: number): string {
  if (minutes <= 0) return '0 giờ';
  const hours = minutes / 60;
  return Number.isInteger(hours)
    ? `${hours} giờ`
    : `${hours.toFixed(1)} giờ`;
}

export function VenueReportsPanel({
  venueId,
  venueName,
  totalVenueCount,
}: VenueReportsPanelProps) {
  const initialRange = getPresetRange('30d');

  const [scope, setScope] = useState<'venue' | 'all'>('venue');
  const [preset, setPreset] = useState<DatePreset>('30d');
  const [fromDate, setFromDate] = useState<string>(initialRange.from);
  const [toDate, setToDate] = useState<string>(initialRange.to);

  const [planOverview, setPlanOverview] =
    useState<OwnerPlanOverviewResponse | null>(null);
  const [report, setReport] = useState<OwnerReportOverviewResponse | null>(
    null,
  );
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(true);
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPlanOverview = useCallback(async () => {
    setIsLoadingPlan(true);
    setErrorMessage(null);
    try {
      const overview = await ownerReportApi.getPlanOverview();
      setPlanOverview(overview);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải thông tin gói dịch vụ lúc này.',
      );
    } finally {
      setIsLoadingPlan(false);
    }
  }, []);

  const loadReport = useCallback(
    async (nextFrom: string, nextTo: string, nextScope: 'venue' | 'all') => {
      if (nextFrom && nextTo && nextFrom > nextTo) {
        setErrorMessage('Ngày bắt đầu không được sau ngày kết thúc.');
        return;
      }
      setIsLoadingReport(true);
      setErrorMessage(null);
      try {
        const data = await ownerReportApi.getOverview({
          from: nextFrom,
          to: nextTo,
          venueId: nextScope === 'venue' ? venueId : null,
        });
        setReport(data);
      } catch (err) {
        if (err instanceof ApiError && err.code === 'REPORTS_NOT_INCLUDED_IN_PLAN') {
          await loadPlanOverview();
          setReport(null);
          return;
        }
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải dữ liệu báo cáo lúc này.',
        );
      } finally {
        setIsLoadingReport(false);
      }
    },
    [venueId, loadPlanOverview],
  );

  useEffect(() => {
    void loadPlanOverview();
  }, [loadPlanOverview]);

  useEffect(() => {
    if (!planOverview || !planOverview.usage.hasReports) {
      return;
    }
    void loadReport(fromDate, toDate, scope);
  }, [planOverview, fromDate, toDate, scope, loadReport]);

  const handleSelectPreset = (nextPreset: Exclude<DatePreset, 'custom'>) => {
    const range = getPresetRange(nextPreset);
    setPreset(nextPreset);
    setFromDate(range.from);
    setToDate(range.to);
  };

  if (isLoadingPlan) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải quyền báo cáo"
        className="space-y-4 animate-pulse"
      >
        <div className="h-24 rounded-2xl bg-[#F1F5F9]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-28 rounded-2xl bg-[#F1F5F9]" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-[#F1F5F9]" />
      </div>
    );
  }

  if (planOverview && !planOverview.usage.hasReports) {
    return <PlanUpgradePaywall planOverview={planOverview} />;
  }

  const summary = report?.summary;
  const maxPeakCount = Math.max(
    1,
    ...(report?.peakHours.map((h) => h.bookingCount) ?? [1]),
  );
  const totalMethodNet = Math.max(
    1,
    ...(report?.revenueByMethod.map((m) => Math.max(0, m.netAmount)) ?? [1]),
  );

  return (
    <div className="space-y-6">
      {/* Filter & Scope Toolbar */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {totalVenueCount > 1 && (
            <div
              role="group"
              aria-label="Phạm vi báo cáo"
              className="inline-flex rounded-xl bg-white border border-[#E2E8F0] p-1"
            >
              <button
                type="button"
                aria-pressed={scope === 'venue'}
                onClick={() => setScope('venue')}
                className={clsx(
                  'rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer',
                  scope === 'venue'
                    ? 'bg-[#329DD2] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]',
                )}
              >
                {venueName}
              </button>
              <button
                type="button"
                aria-pressed={scope === 'all'}
                onClick={() => setScope('all')}
                className={clsx(
                  'rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer',
                  scope === 'all'
                    ? 'bg-[#329DD2] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]',
                )}
              >
                Tất cả cơ sở ({totalVenueCount})
              </button>
            </div>
          )}

          <div className="inline-flex rounded-xl bg-white border border-[#E2E8F0] p-1">
            {(
              [
                { id: '7d', label: '7 ngày' },
                { id: '30d', label: '30 ngày' },
                { id: 'month', label: 'Tháng này' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={preset === item.id}
                onClick={() => handleSelectPreset(item.id)}
                className={clsx(
                  'rounded-lg px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer',
                  preset === item.id
                    ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                    : 'text-[#475569] hover:text-[#0F172A]',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="report-from" className="text-[12px] font-semibold text-[#64748B]">
            Từ
          </label>
          <input
            id="report-from"
            type="date"
            value={fromDate}
            onChange={(e) => {
              setPreset('custom');
              setFromDate(e.target.value);
            }}
            className="h-[36px] rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
          />
          <label htmlFor="report-to" className="text-[12px] font-semibold text-[#64748B]">
            đến
          </label>
          <input
            id="report-to"
            type="date"
            value={toDate}
            onChange={(e) => {
              setPreset('custom');
              setToDate(e.target.value);
            }}
            className="h-[36px] rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
          />
          <button
            type="button"
            disabled={isLoadingReport}
            onClick={() => void loadReport(fromDate, toDate, scope)}
            className="h-[36px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-3.5 text-[12.5px] font-bold text-white cursor-pointer disabled:opacity-60"
          >
            {isLoadingReport ? 'Đang tải...' : 'Cập nhật'}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13.5px] font-semibold text-[#B91C1C]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => void loadReport(fromDate, toDate, scope)}
            className="rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoadingReport && !report && (
        <div
          role="status"
          aria-busy="true"
          className="space-y-4 animate-pulse"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-28 rounded-2xl bg-[#F1F5F9]" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-[#F1F5F9]" />
        </div>
      )}

      {report && summary && (
        <>
          {/* 4 Primary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Doanh thu thực thu
              </p>
              <p className="mt-1.5 text-[23px] font-extrabold text-[#059669]">
                {formatVnd(summary.netRevenueCollected)}
              </p>
              <p className="mt-1.5 text-[12px] text-[#475569]">
                Giá trị đơn: <strong>{formatVnd(summary.grossBookingValue)}</strong>
                {summary.outstandingBalance > 0
                  ? ` · Còn thu ${formatVnd(summary.outstandingBalance)}`
                  : ''}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Tỷ lệ lấp đầy sân
              </p>
              <p className="mt-1.5 text-[23px] font-extrabold text-[#1E7EB0]">
                {summary.occupancyRatePercent.toFixed(1)}%
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#329DD2]"
                  style={{ width: `${Math.min(100, summary.occupancyRatePercent)}%` }}
                />
              </div>
              <p className="mt-1 text-[12px] text-[#475569]">
                {formatHoursFromMinutes(summary.totalBookedMinutes)} /{' '}
                {formatHoursFromMinutes(summary.totalAvailableMinutes)} mở cửa
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Tổng lượt đặt chỗ
              </p>
              <p className="mt-1.5 text-[23px] font-extrabold text-[#0F172A]">
                {summary.totalBookings}
              </p>
              <p className="mt-1.5 text-[12px] text-[#475569]">
                Online: <strong className="text-[#1E7EB0]">{summary.onlineBookings}</strong> ·
                Tại quầy: <strong className="text-[#0F172A]">{summary.staffBookings}</strong>
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Tỷ lệ hủy &amp; No-show
              </p>
              <p className="mt-1.5 text-[23px] font-extrabold text-[#B45309]">
                {summary.cancellationRatePercent.toFixed(1)}%{' '}
                <span className="text-[13px] font-bold text-[#64748B]">hủy</span>
              </p>
              <p className="mt-1.5 text-[12px] text-[#475569]">
                Hủy: <strong>{summary.cancelledCount}</strong> · No-show:{' '}
                <strong className="text-[#B91C1C]">
                  {summary.noShowCount} ({summary.noShowRatePercent.toFixed(1)}%)
                </strong>
              </p>
            </div>
          </div>

          {/* Daily Trend Bar Chart */}
          <RevenueOccupancyChart dailySeries={report.dailySeries} />

          {/* Two-Column Breakdown: Payment Methods & Peak Hours */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Revenue by Method + Refund summary */}
            <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                  Doanh thu theo phương thức thanh toán
                </h3>
                {summary.refundedAmount > 0 && (
                  <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#B91C1C]">
                    Đã hoàn: {formatVnd(summary.refundedAmount)}
                  </span>
                )}
              </div>

              <ul className="space-y-3">
                {report.revenueByMethod.map((item) => {
                  const pct = Math.max(
                    0,
                    Math.min(100, Math.round((Math.max(0, item.netAmount) / totalMethodNet) * 100)),
                  );
                  return (
                    <li key={item.method} className="space-y-1">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-bold text-[#0F172A]">
                          {item.label}{' '}
                          <span className="font-medium text-[#64748B]">
                            ({item.transactionCount} GD)
                          </span>
                        </span>
                        <span className="font-extrabold text-[#059669]">
                          {formatVnd(item.netAmount)}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#10B981]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Peak Hours Distribution */}
            <section className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4">
              <div>
                <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                  Phân bố khung giờ đặt sân
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  Nhận diện khung giờ vàng có nhu cầu đặt cao nhất
                </p>
              </div>

              {report.peakHours.every((h) => h.bookingCount === 0) ? (
                <p className="py-6 text-center text-[13px] text-[#64748B]">
                  Chưa có lượt đặt sân nào trong khoảng thời gian đã chọn.
                </p>
              ) : (
                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {report.peakHours
                    .filter((h) => h.bookingCount > 0)
                    .map((h) => {
                      const pct = Math.round((h.bookingCount / maxPeakCount) * 100);
                      return (
                        <div
                          key={h.hour}
                          className="grid grid-cols-[52px_1fr_80px] items-center gap-2.5 text-[12.5px]"
                        >
                          <span className="font-bold text-[#334155]">
                            {h.label}
                          </span>
                          <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#329DD2]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-right font-bold text-[#0F172A]">
                            {h.bookingCount} đơn
                          </span>
                        </div>
                      );
                    })}
                </div>
              )}
            </section>
          </div>

          {/* Per-Resource Efficiency Table */}
          <section className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-extrabold text-[#0F172A]">
                Hiệu suất từng sân / phòng ({report.resourceBreakdown.length})
              </h3>
              <span className="text-[12px] font-semibold text-[#64748B]">
                Phạm vi: {report.scopeLabel}
              </span>
            </div>

            {report.resourceBreakdown.length === 0 ? (
              <p className="p-6 text-center text-[13.5px] text-[#64748B]">
                Chưa có sân/phòng nào để thống kê.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11.5px] font-bold uppercase tracking-wider text-[#64748B]">
                    <tr>
                      <th className="px-4 py-3">Sân / Phòng</th>
                      <th className="px-4 py-3 text-right">Số đơn</th>
                      <th className="px-4 py-3">Tỷ lệ lấp đầy</th>
                      <th className="px-4 py-3 text-right">Giá trị đơn</th>
                      <th className="px-4 py-3 text-right">Thực thu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {report.resourceBreakdown.map((row) => (
                      <tr key={row.resourceId} className="hover:bg-[#F8FAFC]/80">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#0F172A]">
                            {row.resourceName}
                            {!row.active && (
                              <span className="ml-1.5 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#64748B]">
                                Tạm ẩn
                              </span>
                            )}
                          </p>
                          <p className="text-[11.5px] text-[#64748B]">
                            {row.resourceTypeName || 'Tài nguyên'}
                            {scope === 'all' ? ` · ${row.venueName}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#0F172A]">
                          {row.bookingCount}
                          {row.noShowCount > 0 && (
                            <span className="block text-[11px] font-semibold text-[#B45309]">
                              {row.noShowCount} no-show
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 min-w-[150px]">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#329DD2]"
                                style={{
                                  width: `${Math.min(100, row.occupancyRatePercent)}%`,
                                }}
                              />
                            </div>
                            <span className="w-12 text-right font-bold text-[#1E7EB0]">
                              {row.occupancyRatePercent.toFixed(1)}%
                            </span>
                          </div>
                          <span className="block text-[11px] text-[#64748B] mt-0.5">
                            {formatHoursFromMinutes(row.bookedMinutes)} /{' '}
                            {formatHoursFromMinutes(row.availableMinutes)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#475569]">
                          {formatVnd(row.grossBookingValue)}
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-[#059669]">
                          {formatVnd(row.netRevenueCollected)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
