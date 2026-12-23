'use client';

import clsx from 'clsx';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import {
  AvailabilitySlotResponse,
  AvailabilitySlotStatus,
  ResourceAvailabilityResponse,
} from '../types';
import { formatAttributeValue } from '../utils/publicBookingHelpers';

interface AvailabilitySlotGridProps {
  resource: ResourceAvailabilityResponse | null;
  isOpenDay: boolean;
  openTime: string | null;
  closeTime: string | null;
  isLoading: boolean;
  selectedIndices: number[];
  onToggleSlot: (slotIndex: number) => void;
}

function getSlotStatusText(slot: AvailabilitySlotResponse): string {
  switch (slot.status) {
    case 'AVAILABLE':
      return slot.pricingLabel || 'Còn trống';
    case 'HELD':
      return 'Đang giữ chỗ';
    case 'BOOKED':
      return 'Đã đặt';
    case 'PAST':
      return 'Qua giờ';
    case 'UNPRICED':
      return 'Chưa có giá';
    case 'UNAVAILABLE':
      return 'Chưa mở đặt';
    default:
      return 'Không khả dụng';
  }
}

function getSlotClasses(
  status: AvailabilitySlotStatus,
  isSelected: boolean,
): string {
  if (isSelected) {
    return 'bg-[#329DD2] border-[#329DD2] text-white shadow-md shadow-[#329DD2]/25 cursor-pointer';
  }
  switch (status) {
    case 'AVAILABLE':
      return 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#329DD2] hover:bg-[#EAF6FC]/60 cursor-pointer';
    case 'HELD':
      return 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309] cursor-not-allowed';
    case 'BOOKED':
      return 'bg-[#F1F5F9] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed';
    default:
      return 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed opacity-80';
  }
}

export function AvailabilitySlotGrid({
  resource,
  isOpenDay,
  openTime,
  closeTime,
  isLoading,
  selectedIndices,
  onToggleSlot,
}: AvailabilitySlotGridProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải lưới khung giờ trống"
        className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-4"
      >
        <div className="h-6 w-52 rounded-lg bg-[#F1F5F9] animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[88px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div
        role="status"
        className="rounded-2xl bg-white border border-dashed border-[#CBD5E1] p-8 text-center"
      >
        <h3 className="text-[16px] font-extrabold text-[#0F172A]">
          Cơ sở chưa có sân hoặc phòng đang mở nhận đặt lịch
        </h3>
        <p className="mt-1.5 text-[13.5px] text-[#475569]">
          Vui lòng quay lại sau hoặc liên hệ trực tiếp với cơ sở để được hỗ trợ.
        </p>
      </div>
    );
  }

  const attributeEntries = Object.entries(resource.attributes ?? {}).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== '',
  );
  const availableCount = resource.slots.filter(s => s.bookable).length;

  return (
    <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
      {/* Selected Resource Spec Header */}
      <div className="p-5 sm:p-6 border-b border-[#E2E8F0] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[19px] sm:text-[21px] font-extrabold text-[#0F172A]">
                {resource.name}
              </h2>
              <span className="rounded-full bg-[#EAF6FC] px-2.5 py-0.5 text-[11.5px] font-bold text-[#1E7EB0]">
                {resource.resourceTypeName}
              </span>
              <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#475569]">
                Khung {resource.slotMinutes} phút
              </span>
              {resource.capacity != null && (
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#475569]">
                  Tối đa {resource.capacity} người
                </span>
              )}
            </div>
            {resource.description && (
              <p className="mt-1.5 text-[13.5px] text-[#475569]">
                {resource.description}
              </p>
            )}
          </div>

          {isOpenDay && (
            <span
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${
                availableCount > 0
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#F1F5F9] text-[#64748B]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  availableCount > 0 ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              {availableCount > 0
                ? `${availableCount} khung giờ còn trống`
                : 'Hết giờ trống ngày này'}
            </span>
          )}
        </div>

        {attributeEntries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {attributeEntries.map(([key, value]) => (
              <span
                key={key}
                className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 text-[12px] text-[#475569]"
              >
                <span className="font-semibold text-[#0F172A]">{key}:</span>
                <span>{formatAttributeValue(value)}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Slot Legend & Grid */}
      <div className="p-5 sm:p-6">
        {!isOpenDay ? (
          <div
            role="status"
            className="rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] p-8 text-center"
          >
            <p className="text-[15.5px] font-extrabold text-[#0F172A]">
              Cơ sở đóng cửa vào ngày này
            </p>
            <p className="mt-1 text-[13.5px] text-[#475569]">
              Hãy chọn một ngày khác trong thanh chọn ngày phía trên để xem các khung giờ trống.
            </p>
          </div>
        ) : resource.slots.length === 0 ? (
          <div
            role="status"
            className="rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] p-8 text-center"
          >
            <p className="text-[15px] font-extrabold text-[#0F172A]">
              Không có khung giờ phù hợp trong ngày này
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-[13px] font-semibold text-[#475569]">
                Mở cửa{' '}
                <strong className="text-[#0F172A]">
                  {toShortTime(openTime)} – {toShortTime(closeTime)}
                </strong>{' '}
                · Chạm nhiều khung liền nhau để đặt ca dài hơn
              </p>

              <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white border border-[#CBD5E1]" />
                  Còn trống
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#329DD2]" />
                  Đang chọn
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FDE68A] border border-[#F59E0B]" />
                  Đang giữ
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" />
                  Đã đặt
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {resource.slots.map((slot, idx) => {
                const isSelected = selectedIndices.includes(idx);
                const startLabel = toShortTime(slot.startTime);
                const endLabel = toShortTime(slot.endTime);
                const statusText = isSelected
                  ? 'Đang chọn'
                  : getSlotStatusText(slot);
                const priceText =
                  slot.price != null ? formatVnd(slot.price) : '—';

                return (
                  <button
                    key={slot.startAt}
                    type="button"
                    disabled={!slot.bookable}
                    aria-pressed={isSelected}
                    aria-label={`${startLabel} đến ${endLabel}, ${statusText}${
                      slot.price != null ? `, ${priceText}` : ''
                    }`}
                    onClick={() => onToggleSlot(idx)}
                    className={clsx(
                      'flex flex-col items-center justify-center rounded-xl border px-3 py-3 text-center transition-all focus:outline-none focus:ring-4 focus:ring-[#329DD2]/20',
                      getSlotClasses(slot.status, isSelected),
                    )}
                  >
                    <span
                      className={clsx(
                        'text-[14.5px] font-extrabold tracking-tight',
                        (slot.status === 'BOOKED' || slot.status === 'PAST') &&
                          'line-through',
                      )}
                    >
                      {startLabel} – {endLabel}
                    </span>

                    <span
                      className={clsx(
                        'mt-1 text-[13px] font-bold',
                        isSelected
                          ? 'text-white'
                          : slot.bookable
                            ? 'text-[#1E7EB0]'
                            : 'text-current opacity-80',
                      )}
                    >
                      {slot.bookable || slot.status === 'HELD' || slot.status === 'BOOKED'
                        ? priceText
                        : '—'}
                    </span>

                    <span
                      className={clsx(
                        'mt-0.5 text-[11px] font-semibold truncate max-w-full',
                        isSelected
                          ? 'text-white/95'
                          : slot.status === 'AVAILABLE'
                            ? 'text-[#059669]'
                            : 'text-current opacity-85',
                      )}
                    >
                      {statusText}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
