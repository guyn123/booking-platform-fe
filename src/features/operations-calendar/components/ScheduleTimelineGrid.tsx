'use client';

import { CustomerFlagBadge } from '@/features/customer-flags/components/CustomerFlagBadge';
import { PaymentStatusBadge } from '@/features/payment/components/PaymentStatusBadge';
import { getBookingPaymentStatusMeta } from '@/features/payment/utils/paymentHelpers';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import {
  ManageBookingItemResponse,
  ManageResourceScheduleRow,
  ManageVenueScheduleResponse,
} from '../types';
import {
  buildGridStartTimes,
  buildTimelineTicks,
  getBookingVisualMeta,
  minutesToTimeString,
  timeToMinutes,
} from '../utils/scheduleHelpers';

interface ScheduleTimelineGridProps {
  schedule: ManageVenueScheduleResponse;
  onSelectBooking: (booking: ManageBookingItemResponse) => void;
  onQuickCreateAtSlot: (
    resource: ManageResourceScheduleRow,
    startTime: string,
    endTime: string,
  ) => void;
}

const STATUS_LEGEND = [
  { label: 'Đã xác nhận', dot: 'bg-[#329DD2]' },
  { label: 'Đã check-in', dot: 'bg-[#10B981]' },
  { label: 'Đang giữ chỗ', dot: 'bg-[#F59E0B]' },
  { label: 'Hoàn tất', dot: 'bg-[#14B8A6]' },
  { label: 'Vắng mặt', dot: 'bg-[#475569]' },
  { label: 'Đã hủy', dot: 'bg-[#DC2626]' },
];

export function ScheduleTimelineGrid({
  schedule,
  onSelectBooking,
  onQuickCreateAtSlot,
}: ScheduleTimelineGridProps) {
  if (!schedule.open || !schedule.openTime || !schedule.closeTime) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-white border border-[#E2E8F0] p-8 text-center shadow-xs"
      >
        <p className="text-[16px] font-extrabold text-[#0F172A]">
          Cơ sở không mở cửa vào ngày này
        </p>
        <p className="mt-1 text-[13.5px] text-[#64748B]">
          Kiểm tra cấu hình Giờ mở cửa 7 ngày hoặc chọn một ngày khác trên thanh lịch phía trên.
        </p>
      </div>
    );
  }

  if (schedule.resources.length === 0) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-white border border-[#E2E8F0] p-8 text-center shadow-xs"
      >
        <p className="text-[16px] font-extrabold text-[#0F172A]">
          Cơ sở chưa có sân hoặc phòng nào
        </p>
        <p className="mt-1 text-[13.5px] text-[#64748B]">
          Hãy tạo ít nhất một sân/phòng trong tab &ldquo;Sân / Phòng&rdquo; để bắt đầu nhận lịch và vận hành.
        </p>
      </div>
    );
  }

  const openTime = schedule.openTime;
  const closeTime = schedule.closeTime;
  const openMin = timeToMinutes(openTime);
  const closeMin = timeToMinutes(closeTime);
  const totalSpanMin = Math.max(1, closeMin - openMin);
  const ticks = buildTimelineTicks(openTime, closeTime);
  const minTrackWidthPx = Math.max(720, Math.round((totalSpanMin / 60) * 86));

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
      {/* Legend & Quick Instruction Bar */}
      <div className="px-4 sm:px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-semibold text-[#475569]">
          {STATUS_LEGEND.map(item => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${item.dot}`}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>
        <p className="text-[12px] text-[#64748B]">
          Mở cửa:{' '}
          <strong className="text-[#0F172A]">
            {toShortTime(openTime)} – {toShortTime(closeTime)}
          </strong>{' '}
          · Chạm ô trống để đặt hộ nhanh
        </p>
      </div>

      {/* Desktop & Tablet Resource × Timeline Grid */}
      <div className="hidden md:block overflow-x-auto">
        <div style={{ minWidth: `${210 + minTrackWidthPx}px` }}>
          {/* Time Header */}
          <div className="grid grid-cols-[210px_1fr] border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] border-r border-[#E2E8F0]">
              Sân / Phòng ({schedule.resources.length})
            </div>
            <div className="relative h-9">
              {ticks.map((tick, index) => (
                <span
                  key={tick.minutes}
                  style={{
                    left: `${tick.leftPercent}%`,
                    transform:
                      index === 0
                        ? 'translateX(4px)'
                        : index === ticks.length - 1
                          ? 'translateX(-100%)'
                          : 'translateX(-50%)',
                  }}
                  className="absolute top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-[#64748B] whitespace-nowrap select-none"
                >
                  {tick.label}
                </span>
              ))}
            </div>
          </div>

          {/* Resource Rows */}
          <div className="divide-y divide-[#E2E8F0]">
            {schedule.resources.map(row => {
              const slotStarts = buildGridStartTimes(
                openTime,
                closeTime,
                row.slotMinutes,
              );

              return (
                <div
                  key={row.resourceId}
                  className="grid grid-cols-[210px_1fr] min-h-[82px]"
                >
                  {/* Sticky Resource Meta Cell */}
                  <div className="px-4 py-3 border-r border-[#E2E8F0] bg-white flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-extrabold text-[13.5px] text-[#0F172A] truncate">
                        {row.name}
                      </span>
                      {!row.active && (
                        <span className="shrink-0 rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10.5px] font-bold text-[#64748B]">
                          Tạm ẩn
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#64748B] truncate">
                      {row.resourceTypeName || 'Tài nguyên'} · {row.slotMinutes}p
                      {row.capacity ? ` · ${row.capacity} người` : ''}
                    </p>
                  </div>

                  {/* Interactive Timeline Track */}
                  <div className="relative bg-white">
                    {/* Vertical Tick Lines */}
                    {ticks.map(tick => (
                      <div
                        key={`line-${row.resourceId}-${tick.minutes}`}
                        style={{ left: `${tick.leftPercent}%` }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 border-l border-dashed border-[#E2E8F0]"
                      />
                    ))}

                    {/* Clickable Empty Slot Background Buttons */}
                    {row.active && (
                      <div className="absolute inset-0 flex">
                        {slotStarts.map(slotStart => {
                          const slotStartMin = timeToMinutes(slotStart);
                          const slotEndMin = Math.min(
                            closeMin,
                            slotStartMin + row.slotMinutes,
                          );
                          const slotEnd = minutesToTimeString(slotEndMin);
                          const widthPct =
                            ((slotEndMin - slotStartMin) / totalSpanMin) * 100;

                          return (
                            <button
                              key={`${row.resourceId}-${slotStart}`}
                              type="button"
                              style={{ width: `${widthPct}%` }}
                              title={`Đặt hộ ${row.name} khung ${slotStart} – ${slotEnd}`}
                              aria-label={`Đặt hộ ${row.name} từ ${slotStart} đến ${slotEnd}`}
                              onClick={() =>
                                onQuickCreateAtSlot(row, slotStart, slotEnd)
                              }
                              className="h-full border-r border-[#F1F5F9] hover:bg-[#EAF6FC]/60 transition-colors cursor-pointer group flex items-center justify-center"
                            >
                              <span className="opacity-0 group-hover:opacity-100 text-[11px] font-bold text-[#1E7EB0] bg-white/90 px-1.5 py-0.5 rounded-md border border-[#329DD2]/30 shadow-2xs transition-opacity">
                                + {slotStart}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Positioned Booking Blocks */}
                    {row.bookings.map(booking => {
                      const bStart = Math.max(
                        openMin,
                        timeToMinutes(booking.startTime),
                      );
                      const bEnd = Math.min(
                        closeMin,
                        timeToMinutes(booking.endTime),
                      );
                      const clampedDuration = Math.max(15, bEnd - bStart);
                      const leftPct = ((bStart - openMin) / totalSpanMin) * 100;
                      const widthPct = (clampedDuration / totalSpanMin) * 100;
                      const visual = getBookingVisualMeta(booking);
                      const paymentMeta = getBookingPaymentStatusMeta(
                        booking.paymentStatus,
                      );
                      const isCancelled = booking.status === 'CANCELLED';

                      return (
                        <button
                          key={booking.id}
                          type="button"
                          onClick={() => onSelectBooking(booking)}
                          style={{
                            left: `calc(${leftPct}% + 3px)`,
                            width: `calc(${widthPct}% - 6px)`,
                          }}
                          className={`absolute top-2 bottom-2 z-10 rounded-xl border px-2.5 py-1.5 text-left shadow-2xs transition-all cursor-pointer overflow-hidden flex flex-col justify-between ${visual.blockClass} ${
                            isCancelled ? 'opacity-75' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5 min-w-0">
                            <span
                              className={`text-[12px] font-extrabold truncate ${
                                isCancelled ? 'line-through' : ''
                              }`}
                            >
                              {booking.customerFlag ? '⚠ ' : ''}
                              {booking.customerName || 'Khách đặt chỗ'}
                            </span>
                            <span className="shrink-0 rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-extrabold tracking-tight text-[#0F172A]">
                              {paymentMeta.shortLabel}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold opacity-90 min-w-0">
                            <span className="truncate">
                              {toShortTime(booking.startTime)}–
                              {toShortTime(booking.endTime)} · {booking.code}
                            </span>
                            <span className="shrink-0 font-bold">
                              {visual.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Card List Grouped by Resource */}
      <div className="md:hidden divide-y divide-[#E2E8F0]">
        {schedule.resources.map(row => {
          const defaultStart = toShortTime(openTime);
          const defaultEnd = minutesToTimeString(
            Math.min(closeMin, openMin + row.slotMinutes),
          );

          return (
            <div key={row.resourceId} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-[#0F172A]">
                    {row.name}
                  </h3>
                  <p className="text-[12px] text-[#64748B]">
                    {row.resourceTypeName || 'Tài nguyên'} · {row.slotMinutes}{' '}
                    phút/khung
                  </p>
                </div>

                {row.active && (
                  <button
                    type="button"
                    onClick={() =>
                      onQuickCreateAtSlot(row, defaultStart, defaultEnd)
                    }
                    className="h-[34px] rounded-xl bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3 text-[12px] font-bold text-[#1E7EB0] cursor-pointer"
                  >
                    + Đặt hộ
                  </button>
                )}
              </div>

              {row.bookings.length === 0 ? (
                <p className="rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] px-3.5 py-3 text-[12.5px] text-[#64748B]">
                  Chưa có đơn đặt nào trong ngày.
                </p>
              ) : (
                <ul role="list" className="space-y-2">
                  {row.bookings.map(booking => {
                    const visual = getBookingVisualMeta(booking);
                    return (
                      <li key={booking.id}>
                        <button
                          type="button"
                          onClick={() => onSelectBooking(booking)}
                          className={`w-full text-left rounded-xl border p-3 space-y-1.5 cursor-pointer ${visual.blockClass}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13.5px] font-extrabold">
                              {toShortTime(booking.startTime)} –{' '}
                              {toShortTime(booking.endTime)}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${visual.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${visual.dotClass}`}
                                aria-hidden="true"
                              />
                              {visual.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[12.5px]">
                            <span className="font-bold truncate">
                              {booking.customerName || 'Khách đặt chỗ'}
                              {booking.customerPhone
                                ? ` · ${booking.customerPhone}`
                                : ''}
                            </span>
                            <span className="shrink-0 font-extrabold">
                              {formatVnd(booking.priceTotal)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11.5px] opacity-90">
                            <span>
                              Mã: <strong>{booking.code}</strong> ·{' '}
                              {booking.source === 'STAFF'
                                ? 'Đặt tại quầy'
                                : 'Đặt online'}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {booking.customerFlag && (
                                <CustomerFlagBadge
                                  action={booking.customerFlag.action}
                                  compact
                                />
                              )}
                              <PaymentStatusBadge
                                status={booking.paymentStatus}
                                compact
                              />
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
