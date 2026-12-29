'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { formatIsoDateVietnamese } from '@/features/public-booking/utils/publicBookingHelpers';
import { operationsCalendarApi } from '../api/operationsCalendarApi';
import {
  ManageBookingItemResponse,
  ManageResourceScheduleRow,
} from '../types';
import {
  buildGridStartTimes,
  buildValidEndTimes,
} from '../utils/scheduleHelpers';

interface StaffBookingModalProps {
  venueId: string;
  date: string;
  openTime: string | null;
  closeTime: string | null;
  resources: ManageResourceScheduleRow[];
  initialResourceId?: string;
  initialStartTime?: string;
  initialEndTime?: string;
  onClose: () => void;
  onCreated: (booking: ManageBookingItemResponse) => void;
}

export function StaffBookingModal({
  venueId,
  date,
  openTime,
  closeTime,
  resources,
  initialResourceId,
  initialStartTime,
  initialEndTime,
  onClose,
  onCreated,
}: StaffBookingModalProps) {
  const activeResources = useMemo(
    () => resources.filter(r => r.active),
    [resources],
  );

  const [resourceId, setResourceId] = useState<string>(
    () => initialResourceId || activeResources[0]?.resourceId || '',
  );

  const selectedResource = useMemo(
    () => activeResources.find(r => r.resourceId === resourceId) ?? activeResources[0] ?? null,
    [activeResources, resourceId],
  );

  const slotMinutes = selectedResource?.slotMinutes ?? 60;

  const startOptions = useMemo(
    () => buildGridStartTimes(openTime, closeTime, slotMinutes),
    [openTime, closeTime, slotMinutes],
  );

  const [startTime, setStartTime] = useState<string>(() => {
    if (initialStartTime && startOptions.includes(initialStartTime)) {
      return initialStartTime;
    }
    return startOptions[0] ?? '';
  });

  const endOptions = useMemo(
    () => buildValidEndTimes(startTime, closeTime, slotMinutes),
    [startTime, closeTime, slotMinutes],
  );

  const [endTime, setEndTime] = useState<string>(() => {
    if (initialEndTime && endOptions.includes(initialEndTime)) {
      return initialEndTime;
    }
    return endOptions[0] ?? '';
  });

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [participants, setParticipants] = useState('');
  const [note, setNote] = useState('');
  const [useOverridePrice, setUseOverridePrice] = useState(false);
  const [overridePriceRaw, setOverridePriceRaw] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (startOptions.length > 0 && !startOptions.includes(startTime)) {
      setStartTime(startOptions[0]);
    }
  }, [startOptions, startTime]);

  useEffect(() => {
    if (endOptions.length > 0 && !endOptions.includes(endTime)) {
      setEndTime(endOptions[0]);
    }
  }, [endOptions, endTime]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedResource) {
      setErrorMsg('Không có sân/phòng nào đang mở để đặt hộ.');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMsg('Vui lòng chọn khung giờ hợp lệ trong giờ mở cửa.');
      return;
    }
    if (!guestName.trim() || !guestPhone.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ họ tên và số điện thoại khách hàng.');
      return;
    }

    let parsedParticipants: number | undefined;
    if (participants.trim()) {
      const value = Number(participants.trim());
      if (!Number.isInteger(value) || value < 1) {
        setErrorMsg('Số người tham gia phải là số nguyên dương.');
        return;
      }
      if (selectedResource.capacity && value > selectedResource.capacity) {
        setErrorMsg(
          `Số người vượt quá sức chứa tối đa của ${selectedResource.name} (${selectedResource.capacity} người).`,
        );
        return;
      }
      parsedParticipants = value;
    }

    let parsedOverridePrice: number | undefined;
    if (useOverridePrice) {
      const value = Number(overridePriceRaw.replace(/[^0-9]/g, ''));
      if (!Number.isFinite(value) || overridePriceRaw.trim() === '' || value < 0) {
        setErrorMsg('Vui lòng nhập mức giá tùy chỉnh hợp lệ (≥ 0đ).');
        return;
      }
      parsedOverridePrice = value;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const created = await operationsCalendarApi.createStaffBooking(venueId, {
        resourceId: selectedResource.resourceId,
        date,
        startTime,
        endTime,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim() || undefined,
        participants: parsedParticipants,
        note: note.trim() || undefined,
        overridePriceTotal: parsedOverridePrice,
      });
      onCreated(created);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể tạo đơn đặt tại quầy. Vui lòng thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[540px] rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden my-auto">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-[#EAF6FC] px-2.5 py-0.5 text-[11px] font-bold text-[#1E7EB0]">
              Đặt tại quầy · Xác nhận ngay
            </span>
            <h2
              id="staff-booking-modal-title"
              className="mt-1 text-[18px] font-extrabold text-[#0F172A]"
            >
              Đặt hộ khách tại quầy
            </h2>
            <p className="text-[12.5px] text-[#64748B]">
              {formatIsoDateVietnamese(date)}
            </p>
          </div>

          <button
            type="button"
            aria-label="Đóng hộp thoại đặt hộ"
            onClick={onClose}
            className="h-9 w-9 rounded-xl border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] text-[18px] font-bold cursor-pointer"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="staff-resource-select"
              className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
            >
              Chọn sân / phòng <span className="text-[#EB2F33]">*</span>
            </label>
            <select
              id="staff-resource-select"
              value={selectedResource?.resourceId ?? ''}
              onChange={e => setResourceId(e.target.value)}
              className="w-full h-[44px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
            >
              {activeResources.map(res => (
                <option key={res.resourceId} value={res.resourceId}>
                  {res.name}
                  {res.resourceTypeName ? ` (${res.resourceTypeName})` : ''} ·{' '}
                  {res.slotMinutes} phút/khung
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="staff-start-time"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Giờ bắt đầu <span className="text-[#EB2F33]">*</span>
              </label>
              <select
                id="staff-start-time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              >
                {startOptions.map(t => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="staff-end-time"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Giờ kết thúc <span className="text-[#EB2F33]">*</span>
              </label>
              <select
                id="staff-end-time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              >
                {endOptions.map(t => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="staff-guest-name"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Họ tên khách <span className="text-[#EB2F33]">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="staff-guest-name"
                type="text"
                required
                maxLength={120}
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                placeholder="VD: Anh Minh"
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              />
            </div>

            <div>
              <label
                htmlFor="staff-guest-phone"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Số điện thoại <span className="text-[#EB2F33]">*</span>
              </label>
              <input
                id="staff-guest-phone"
                type="tel"
                required
                maxLength={30}
                value={guestPhone}
                onChange={e => setGuestPhone(e.target.value)}
                placeholder="VD: 0901234567"
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="staff-guest-email"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Email (tùy chọn)
              </label>
              <input
                id="staff-guest-email"
                type="email"
                maxLength={255}
                value={guestEmail}
                onChange={e => setGuestEmail(e.target.value)}
                placeholder="khach@example.com"
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              />
            </div>

            <div>
              <label
                htmlFor="staff-participants"
                className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
              >
                Số người{' '}
                {selectedResource?.capacity
                  ? `(tối đa ${selectedResource.capacity})`
                  : '(tùy chọn)'}
              </label>
              <input
                id="staff-participants"
                type="number"
                min={1}
                max={selectedResource?.capacity ?? 500}
                value={participants}
                onChange={e => setParticipants(e.target.value)}
                placeholder="VD: 4"
                className="w-full h-[44px] rounded-xl border border-[#CBD5E1] px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="staff-note"
              className="block text-[13px] font-bold text-[#0F172A] mb-1.5"
            >
              Ghi chú tại quầy
            </label>
            <input
              id="staff-note"
              type="text"
              maxLength={500}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="VD: Khách quen đặt qua điện thoại, thuê thêm vợt"
              className="w-full h-[44px] rounded-xl border border-[#CBD5E1] px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20"
            />
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
            <label className="flex items-center gap-2.5 text-[13px] font-bold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={useOverridePrice}
                onChange={e => setUseOverridePrice(e.target.checked)}
                className="h-4 w-4 rounded accent-[#329DD2]"
              />
              <span>Tùy chỉnh tổng tiền tại quầy (bỏ qua bảng giá tự động)</span>
            </label>

            {useOverridePrice && (
              <div>
                <label
                  htmlFor="staff-override-price"
                  className="block text-[12px] font-semibold text-[#475569] mb-1"
                >
                  Tổng tiền áp dụng (VNĐ)
                </label>
                <input
                  id="staff-override-price"
                  type="number"
                  min={0}
                  step={1000}
                  value={overridePriceRaw}
                  onChange={e => setOverridePriceRaw(e.target.value)}
                  placeholder="VD: 150000"
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-bold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
                />
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-[44px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={isSubmitting || activeResources.length === 0}
              className="h-[44px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[14px] font-bold text-white shadow-sm shadow-[#EB2F33]/25 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Đang tạo đơn...' : 'Xác nhận đặt tại quầy'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
