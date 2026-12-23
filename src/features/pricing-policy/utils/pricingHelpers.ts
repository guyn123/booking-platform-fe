import { PricingRuleResponse } from '../types';

export interface DayChipOption {
  day: number;
  shortLabel: string;
  fullLabel: string;
}

export const DAY_CHIP_OPTIONS: DayChipOption[] = [
  { day: 1, shortLabel: 'T2', fullLabel: 'Thứ 2' },
  { day: 2, shortLabel: 'T3', fullLabel: 'Thứ 3' },
  { day: 3, shortLabel: 'T4', fullLabel: 'Thứ 4' },
  { day: 4, shortLabel: 'T5', fullLabel: 'Thứ 5' },
  { day: 5, shortLabel: 'T6', fullLabel: 'Thứ 6' },
  { day: 6, shortLabel: 'T7', fullLabel: 'Thứ 7' },
  { day: 7, shortLabel: 'CN', fullLabel: 'Chủ nhật' },
];

export const ALL_WEEK_DAYS = [1, 2, 3, 4, 5, 6, 7];
export const WEEKDAY_DAYS = [1, 2, 3, 4, 5];
export const WEEKEND_DAYS = [6, 7];

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export function toShortTime(timeStr?: string | null): string {
  if (!timeStr) return '06:00';
  return timeStr.length >= 5 ? timeStr.slice(0, 5) : timeStr;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDaysSummary(days: number[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  if (sorted.length === 7) {
    return 'Cả tuần (T2 – CN)';
  }
  if (
    sorted.length === 5 &&
    sorted.every((day, idx) => day === idx + 1)
  ) {
    return 'Ngày thường (T2 – T6)';
  }
  if (sorted.length === 2 && sorted[0] === 6 && sorted[1] === 7) {
    return 'Cuối tuần (T7 – CN)';
  }
  const labelMap = new Map(DAY_CHIP_OPTIONS.map(d => [d.day, d.shortLabel]));
  return sorted.map(d => labelMap.get(d) ?? `T${d}`).join(', ');
}

export function formatRuleScopeLabel(rule: PricingRuleResponse): string {
  if (rule.resourceId) {
    return `Sân/Phòng: ${rule.resourceName ?? 'Riêng lẻ'}`;
  }
  if (rule.resourceTypeId) {
    return `Loại: ${rule.resourceTypeName ?? 'Theo loại'}`;
  }
  return 'Mặc định toàn cơ sở';
}
