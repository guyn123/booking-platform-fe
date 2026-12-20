import { OpeningHoursItem } from '../types';

export interface DayScheduleRow {
  dayOfWeek: number;
  label: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export const DAY_OF_WEEK_LABELS: Record<number, string> = {
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
  7: 'Chủ nhật',
};

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isValidSlugFormat(slug: string): boolean {
  const normalized = slug.trim().toLowerCase();
  return (
    normalized.length >= 3 &&
    normalized.length <= 60 &&
    SLUG_REGEX.test(normalized)
  );
}

export function toVietnameseSlug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 60);
}

export function normalizeTimeHHmm(value?: string | null): string {
  if (!value) {
    return '06:00';
  }
  const trimmed = value.trim();
  if (trimmed.length >= 5) {
    return trimmed.slice(0, 5);
  }
  return trimmed;
}

export function buildDefaultScheduleRows(): DayScheduleRow[] {
  return [1, 2, 3, 4, 5, 6, 7].map(day => ({
    dayOfWeek: day,
    label: DAY_OF_WEEK_LABELS[day],
    isOpen: true,
    openTime: '06:00',
    closeTime: '22:00',
  }));
}

export function openingHoursToRows(hours: OpeningHoursItem[]): DayScheduleRow[] {
  const byDay = new Map<number, OpeningHoursItem>();
  hours.forEach(item => {
    byDay.set(item.dayOfWeek, item);
  });

  return [1, 2, 3, 4, 5, 6, 7].map(day => {
    const found = byDay.get(day);
    return {
      dayOfWeek: day,
      label: DAY_OF_WEEK_LABELS[day],
      isOpen: Boolean(found),
      openTime: found ? normalizeTimeHHmm(found.openTime) : '06:00',
      closeTime: found ? normalizeTimeHHmm(found.closeTime) : '22:00',
    };
  });
}

export function rowsToOpeningHoursPayload(
  rows: DayScheduleRow[],
): OpeningHoursItem[] {
  return rows
    .filter(row => row.isOpen)
    .map(row => ({
      dayOfWeek: row.dayOfWeek,
      openTime: normalizeTimeHHmm(row.openTime),
      closeTime: normalizeTimeHHmm(row.closeTime),
    }));
}

export function validateScheduleRows(rows: DayScheduleRow[]): string | null {
  for (const row of rows) {
    if (!row.isOpen) {
      continue;
    }
    if (!row.openTime || !row.closeTime) {
      return `Vui lòng nhập đầy đủ giờ mở/đóng cửa cho ${row.label}.`;
    }
    if (row.openTime >= row.closeTime) {
      return `Giờ mở cửa phải sớm hơn giờ đóng cửa (${row.label}).`;
    }
  }
  return null;
}
