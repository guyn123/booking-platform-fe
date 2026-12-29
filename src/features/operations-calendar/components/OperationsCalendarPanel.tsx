'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  formatIsoDateVietnamese,
  getTodayIsoInTimezone,
} from '@/features/public-booking/utils/publicBookingHelpers';
import { operationsCalendarApi } from '../api/operationsCalendarApi';
import {
  ManageBookingItemResponse,
  ManageResourceScheduleRow,
  ManageVenueScheduleResponse,
} from '../types';
import { shiftIsoDate } from '../utils/scheduleHelpers';
import { BookingDetailModal } from './BookingDetailModal';
import { QuickCheckInBar } from './QuickCheckInBar';
import { ScheduleStatsStrip } from './ScheduleStatsStrip';
import { ScheduleTimelineGrid } from './ScheduleTimelineGrid';
import { StaffBookingModal } from './StaffBookingModal';

interface OperationsCalendarPanelProps {
  venueId: string;
  timezone?: string;
}

interface StaffBookingDraft {
  resourceId?: string;
  startTime?: string;
  endTime?: string;
}

export function OperationsCalendarPanel({
  venueId,
  timezone = 'Asia/Ho_Chi_Minh',
}: OperationsCalendarPanelProps) {
  const todayIso = getTodayIsoInTimezone(timezone);

  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [includeCancelled, setIncludeCancelled] = useState(false);

  const [schedule, setSchedule] = useState<ManageVenueScheduleResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const [activeBooking, setActiveBooking] =
    useState<ManageBookingItemResponse | null>(null);
  const [staffModalDraft, setStaffModalDraft] =
    useState<StaffBookingDraft | null>(null);

  const fetchSchedule = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (mode === 'initial') {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setLoadError(null);
      try {
        const data = await operationsCalendarApi.getDailySchedule(
          venueId,
          selectedDate,
          includeCancelled,
        );
        setSchedule(data);
      } catch (err) {
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Không thể tải lịch vận hành cho ngày đã chọn.',
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [venueId, selectedDate, includeCancelled],
  );

  useEffect(() => {
    void fetchSchedule('initial');
  }, [fetchSchedule]);

  const handleQuickCreateAtSlot = (
    resource: ManageResourceScheduleRow,
    startTime: string,
    endTime: string,
  ) => {
    setStaffModalDraft({
      resourceId: resource.resourceId,
      startTime,
      endTime,
    });
  };

  const handleStaffBookingCreated = (created: ManageBookingItemResponse) => {
    setStaffModalDraft(null);
    setActionFeedback(
      `Đã tạo đơn đặt tại quầy ${created.code} cho ${created.customerName || 'khách hàng'}.`,
    );
    void fetchSchedule('refresh');
  };

  const handleBookingUpdated = (
    updated: ManageBookingItemResponse,
    message: string,
  ) => {
    setActiveBooking(updated);
    setActionFeedback(message);
    void fetchSchedule('refresh');
  };

  const handleQuickCheckInSuccess = (checked: ManageBookingItemResponse) => {
    setActionFeedback(
      `Đã check-in đơn ${checked.code} (${checked.customerName || 'khách đặt chỗ'}).`,
    );
    if (checked.date === selectedDate) {
      void fetchSchedule('refresh');
    }
  };

  const canCreateStaffBooking = Boolean(
    schedule?.open &&
      schedule.openTime &&
      schedule.closeTime &&
      schedule.resources.some(r => r.active),
  );

  return (
    <div className="space-y-5">
      {/* Date Navigation & Primary Actions Toolbar */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Xem ngày hôm trước"
            onClick={() => setSelectedDate(prev => shiftIsoDate(prev, -1))}
            className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3 text-[13px] font-bold text-[#0F172A] cursor-pointer"
          >
            ← Trước
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(todayIso)}
            className={`h-[40px] rounded-xl px-3.5 text-[13px] font-bold transition-colors cursor-pointer ${
              selectedDate === todayIso
                ? 'bg-[#329DD2] text-white shadow-xs'
                : 'border border-[#CBD5E1] bg-white text-[#1E7EB0] hover:bg-[#EAF6FC]'
            }`}
          >
            Hôm nay
          </button>

          <input
            type="date"
            aria-label="Chọn ngày xem lịch vận hành"
            value={selectedDate}
            onChange={e => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-bold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />

          <button
            type="button"
            aria-label="Xem ngày hôm sau"
            onClick={() => setSelectedDate(prev => shiftIsoDate(prev, 1))}
            className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3 text-[13px] font-bold text-[#0F172A] cursor-pointer"
          >
            Sau →
          </button>

          <span className="hidden sm:inline-block pl-1 text-[13.5px] font-bold text-[#0F172A]">
            {formatIsoDateVietnamese(selectedDate)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 h-[40px] text-[12.5px] font-semibold text-[#475569] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeCancelled}
              onChange={e => setIncludeCancelled(e.target.checked)}
              className="h-4 w-4 rounded accent-[#329DD2]"
            />
            <span>Hiện đơn đã hủy</span>
          </label>

          <button
            type="button"
            disabled={isRefreshing || isLoading}
            onClick={() => void fetchSchedule('refresh')}
            className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3.5 text-[13px] font-bold text-[#0F172A] cursor-pointer disabled:opacity-60"
          >
            {isRefreshing ? 'Đang tải...' : 'Làm mới'}
          </button>

          <button
            type="button"
            disabled={!canCreateStaffBooking}
            onClick={() => setStaffModalDraft({})}
            className="inline-flex h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-4 text-[13.5px] font-bold text-white shadow-sm shadow-[#EB2F33]/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span aria-hidden="true">+</span>
            <span>Đặt hộ tại quầy</span>
          </button>
        </div>
      </div>

      {/* Quick Check-in / Lookup Bar */}
      <QuickCheckInBar
        onLookupFound={found => setActiveBooking(found)}
        onCheckedIn={handleQuickCheckInSuccess}
      />

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          role="status"
          className="rounded-xl border border-[#BAE6FD] bg-[#EAF6FC] px-4 py-2.5 flex items-center justify-between gap-3 text-[13px] font-semibold text-[#0C4A6E]"
        >
          <span>{actionFeedback}</span>
          <button
            type="button"
            aria-label="Ẩn thông báo"
            onClick={() => setActionFeedback(null)}
            className="text-[16px] font-bold text-[#1E7EB0] hover:text-[#0C4A6E] cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Đang tải lịch vận hành"
          className="space-y-4"
        >
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map(idx => (
              <div
                key={idx}
                className="h-24 rounded-2xl bg-[#F1F5F9] animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-[#F1F5F9] animate-pulse" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-2xl bg-white border border-[#FECACA] p-6 text-center space-y-3"
        >
          <p className="text-[15px] font-extrabold text-[#B91C1C]">
            Không thể tải lịch vận hành
          </p>
          <p className="text-[13.5px] text-[#475569]">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchSchedule('initial')}
            className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : schedule ? (
        <>
          <ScheduleStatsStrip stats={schedule.stats} />
          <ScheduleTimelineGrid
            schedule={schedule}
            onSelectBooking={booking => setActiveBooking(booking)}
            onQuickCreateAtSlot={handleQuickCreateAtSlot}
          />
        </>
      ) : null}

      {/* Counter Walk-in / Phone Booking Modal */}
      {staffModalDraft && schedule && (
        <StaffBookingModal
          venueId={venueId}
          date={selectedDate}
          openTime={schedule.openTime}
          closeTime={schedule.closeTime}
          resources={schedule.resources}
          initialResourceId={staffModalDraft.resourceId}
          initialStartTime={staffModalDraft.startTime}
          initialEndTime={staffModalDraft.endTime}
          onClose={() => setStaffModalDraft(null)}
          onCreated={handleStaffBookingCreated}
        />
      )}

      {/* Booking Detail & Check-in / Complete / Cancel Modal */}
      {activeBooking && (
        <BookingDetailModal
          booking={activeBooking}
          timezone={schedule?.timezone ?? timezone}
          onClose={() => setActiveBooking(null)}
          onUpdated={handleBookingUpdated}
        />
      )}
    </div>
  );
}
