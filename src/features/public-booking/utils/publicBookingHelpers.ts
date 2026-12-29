import { formatVnd, toShortTime } from '@/features/pricing-policy/utils/pricingHelpers';
import {
  AvailabilitySlotResponse,
  PublicVenueDetailResponse,
} from '../types';

export interface DateOption {
  isoDate: string;
  weekdayLabel: string;
  dayMonthLabel: string;
  relativeTag: string | null;
}

const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
  7: 'Chủ nhật',
};

const SHORT_WEEKDAY_BY_JS_DAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function getTodayIsoInTimezone(timeZone = 'Asia/Ho_Chi_Minh'): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const year = parts.find(p => p.type === 'year')?.value;
    const month = parts.find(p => p.type === 'month')?.value;
    const day = parts.find(p => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback to local clock if timeZone is invalid
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildUpcomingDateOptions(
  baseIsoDate: string,
  daysCount = 14,
): DateOption[] {
  const [y, m, d] = baseIsoDate.split('-').map(Number);
  const startUtc = new Date(Date.UTC(y, m - 1, d));
  const options: DateOption[] = [];

  for (let offset = 0; offset < daysCount; offset += 1) {
    const current = new Date(startUtc.getTime() + offset * 86_400_000);
    const isoYear = current.getUTCFullYear();
    const isoMonth = String(current.getUTCMonth() + 1).padStart(2, '0');
    const isoDay = String(current.getUTCDate()).padStart(2, '0');
    const isoDate = `${isoYear}-${isoMonth}-${isoDay}`;

    options.push({
      isoDate,
      weekdayLabel: SHORT_WEEKDAY_BY_JS_DAY[current.getUTCDay()],
      dayMonthLabel: `${isoDay}/${isoMonth}`,
      relativeTag:
        offset === 0 ? 'Hôm nay' : offset === 1 ? 'Ngày mai' : null,
    });
  }

  return options;
}

export function formatIsoDateVietnamese(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  const jsDay = dateObj.getUTCDay();
  const isoDayOfWeek = jsDay === 0 ? 7 : jsDay;
  const dayName = WEEKDAY_LABELS[isoDayOfWeek] ?? '';
  return `${dayName}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

export function formatOpeningDayLabel(dayOfWeek: number): string {
  return WEEKDAY_LABELS[dayOfWeek] ?? `Thứ ${dayOfWeek}`;
}

export function formatFullAddress(
  venue: Pick<PublicVenueDetailResponse, 'address' | 'ward' | 'district' | 'city'>,
): string {
  return [venue.address, venue.ward, venue.district, venue.city]
    .filter(part => Boolean(part && part.trim()))
    .join(', ');
}

export function formatPriceRange(
  minPricePerHour: number | null,
  maxPricePerHour: number | null,
): string {
  if (minPricePerHour == null) {
    return 'Liên hệ báo giá';
  }
  if (maxPricePerHour == null || maxPricePerHour === minPricePerHour) {
    return `${formatVnd(minPricePerHour)} / giờ`;
  }
  return `${formatVnd(minPricePerHour)} – ${formatVnd(maxPricePerHour)} / giờ`;
}

export function formatAttributeValue(value: unknown): string {
  if (typeof value === 'boolean') {
    return value ? 'Có' : 'Không';
  }
  if (Array.isArray(value)) {
    return value.map(item => String(item)).join(', ');
  }
  return String(value);
}

export function formatInstantVietnam(
  isoInstant: string | null | undefined,
  timeZone = 'Asia/Ho_Chi_Minh',
): string {
  if (!isoInstant) return '';
  const date = new Date(isoInstant);
  if (Number.isNaN(date.getTime())) return isoInstant;
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour12: false,
    }).format(date);
  } catch {
    return date.toLocaleString('vi-VN');
  }
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Selects or adjusts a contiguous range of bookable slots.
 * Clicking an adjacent or span-able bookable slot extends the contiguous block;
 * clicking across a non-bookable gap starts a fresh single-slot selection.
 */
export function toggleConsecutiveSlotSelection(
  slots: AvailabilitySlotResponse[],
  currentIndices: number[],
  clickedIndex: number,
): number[] {
  const target = slots[clickedIndex];
  if (!target || !target.bookable) {
    return currentIndices;
  }

  if (currentIndices.length === 0) {
    return [clickedIndex];
  }

  const sorted = [...currentIndices].sort((a, b) => a - b);
  const minIdx = sorted[0];
  const maxIdx = sorted[sorted.length - 1];

  // Clicking the only selected slot clears selection
  if (sorted.length === 1 && clickedIndex === minIdx) {
    return [];
  }

  // Clicking boundary of a multi-slot selection shrinks it
  if (clickedIndex === minIdx) {
    return sorted.slice(1);
  }
  if (clickedIndex === maxIdx) {
    return sorted.slice(0, -1);
  }

  // Clicking inside an already-selected span trims from clickedIndex onward
  if (clickedIndex > minIdx && clickedIndex < maxIdx) {
    return sorted.filter(idx => idx <= clickedIndex);
  }

  // Trying to extend contiguous selection to clickedIndex
  const rangeStart = Math.min(minIdx, clickedIndex);
  const rangeEnd = Math.max(maxIdx, clickedIndex);
  const candidateRange: number[] = [];
  let allContiguousAndBookable = true;

  for (let i = rangeStart; i <= rangeEnd; i += 1) {
    const slot = slots[i];
    if (!slot || !slot.bookable) {
      allContiguousAndBookable = false;
      break;
    }
    if (i > rangeStart) {
      const prevSlot = slots[i - 1];
      if (toShortTime(prevSlot.endTime) !== toShortTime(slot.startTime)) {
        allContiguousAndBookable = false;
        break;
      }
    }
    candidateRange.push(i);
  }

  return allContiguousAndBookable ? candidateRange : [clickedIndex];
}
