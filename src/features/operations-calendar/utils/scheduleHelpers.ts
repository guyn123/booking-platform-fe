import { ManageBookingItemResponse } from '../types';

export interface TimelineTick {
  minutes: number;
  label: string;
  leftPercent: number;
}

export interface BookingVisualMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
  blockClass: string;
}

export function timeToMinutes(timeStr: string | null | undefined): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(':').map(Number);
  const hours = Number.isFinite(parts[0]) ? parts[0] : 0;
  const minutes = Number.isFinite(parts[1]) ? parts[1] : 0;
  return hours * 60 + minutes;
}

export function minutesToTimeString(totalMinutes: number): string {
  const safe = Math.max(0, Math.min(24 * 60, Math.floor(totalMinutes)));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const next = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const year = next.getUTCFullYear();
  const month = String(next.getUTCMonth() + 1).padStart(2, '0');
  const day = String(next.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Extracts a normalized booking code from direct input or a scanned QR string.
 */
export function extractBookingCode(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/DC-[A-Z0-9]{4,16}/i);
  if (match) {
    return match[0].toUpperCase();
  }
  return trimmed.toUpperCase();
}

export function buildTimelineTicks(
  openTime: string,
  closeTime: string,
): TimelineTick[] {
  const openMin = timeToMinutes(openTime);
  const closeMin = timeToMinutes(closeTime);
  const totalSpan = closeMin - openMin;
  if (totalSpan <= 0) return [];

  const step = totalSpan <= 300 ? 30 : 60;
  const ticks: TimelineTick[] = [];

  for (let min = openMin; min <= closeMin; min += step) {
    ticks.push({
      minutes: min,
      label: minutesToTimeString(min),
      leftPercent: ((min - openMin) / totalSpan) * 100,
    });
  }

  const last = ticks[ticks.length - 1];
  if (last && last.minutes < closeMin) {
    ticks.push({
      minutes: closeMin,
      label: minutesToTimeString(closeMin),
      leftPercent: 100,
    });
  }

  return ticks;
}

export function buildGridStartTimes(
  openTime: string | null | undefined,
  closeTime: string | null | undefined,
  slotMinutes: number,
): string[] {
  if (!openTime || !closeTime) return [];
  const openMin = timeToMinutes(openTime);
  const closeMin = timeToMinutes(closeTime);
  const safeSlot = slotMinutes > 0 ? slotMinutes : 60;
  const result: string[] = [];

  for (let cursor = openMin; cursor + safeSlot <= closeMin; cursor += safeSlot) {
    result.push(minutesToTimeString(cursor));
  }
  return result;
}

export function buildValidEndTimes(
  startTime: string,
  closeTime: string | null | undefined,
  slotMinutes: number,
): string[] {
  if (!startTime || !closeTime) return [];
  const startMin = timeToMinutes(startTime);
  const closeMin = timeToMinutes(closeTime);
  const safeSlot = slotMinutes > 0 ? slotMinutes : 60;
  const result: string[] = [];

  for (let cursor = startMin + safeSlot; cursor <= closeMin; cursor += safeSlot) {
    result.push(minutesToTimeString(cursor));
  }
  return result;
}

export function getBookingVisualMeta(
  booking: Pick<ManageBookingItemResponse, 'status' | 'checkedInAt'>,
): BookingVisualMeta {
  if (booking.status === 'CANCELLED') {
    return {
      label: 'Đã hủy',
      badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
      dotClass: 'bg-[#DC2626]',
      blockClass:
        'bg-[#FEF2F2]/90 border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEE2E2]',
    };
  }
  if (booking.status === 'NO_SHOW') {
    return {
      label: 'Vắng mặt',
      badgeClass: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
      dotClass: 'bg-[#475569]',
      blockClass:
        'bg-[#F1F5F9] border-[#94A3B8] text-[#1E293B] hover:bg-[#E2E8F0]',
    };
  }
  if (booking.status === 'COMPLETED') {
    return {
      label: 'Hoàn tất',
      badgeClass: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
      dotClass: 'bg-[#14B8A6]',
      blockClass:
        'bg-[#F0FDFA] border-[#5EEAD4] text-[#115E59] hover:bg-[#CCFBF1]',
    };
  }
  if (booking.status === 'HELD') {
    return {
      label: 'Đang giữ chỗ',
      badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
      dotClass: 'bg-[#F59E0B]',
      blockClass:
        'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E] hover:bg-[#FEF3C7]',
    };
  }
  if (booking.status === 'CONFIRMED' && booking.checkedInAt) {
    return {
      label: 'Đã check-in',
      badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
      dotClass: 'bg-[#10B981]',
      blockClass:
        'bg-[#ECFDF5] border-[#34D399] text-[#065F46] hover:bg-[#D1FAE5]',
    };
  }
  return {
    label: 'Đã xác nhận',
    badgeClass: 'bg-[#EAF6FC] text-[#1E7EB0] border-[#BAE6FD]',
    dotClass: 'bg-[#329DD2]',
    blockClass:
      'bg-[#EAF6FC] border-[#329DD2]/70 text-[#0C4A6E] hover:bg-[#D8EFFB]',
  };
}
