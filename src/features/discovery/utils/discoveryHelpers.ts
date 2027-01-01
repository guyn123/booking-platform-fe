import { resolvePublicImageUrl } from '@/features/venue-images/utils/imageUrl';
import {
  DiscoverySearchParams,
  DiscoverySortOption,
  PublicVenueCardResponse,
  ResourceCategory,
  TimeWindowPresetId,
} from '../types';

export interface TimeWindowPreset {
  id: Exclude<TimeWindowPresetId, 'custom'>;
  label: string;
  shortLabel: string;
  startTime: string;
  endTime: string;
}

export const TIME_WINDOW_PRESETS: TimeWindowPreset[] = [
  {
    id: 'all',
    label: 'Mọi khung giờ',
    shortLabel: 'Mọi giờ',
    startTime: '',
    endTime: '',
  },
  {
    id: 'morning',
    label: 'Sáng (06:00 – 12:00)',
    shortLabel: 'Sáng 06-12h',
    startTime: '06:00',
    endTime: '12:00',
  },
  {
    id: 'afternoon',
    label: 'Chiều (12:00 – 17:00)',
    shortLabel: 'Chiều 12-17h',
    startTime: '12:00',
    endTime: '17:00',
  },
  {
    id: 'evening',
    label: 'Tối (17:00 – 22:30)',
    shortLabel: 'Tối 17-22h30',
    startTime: '17:00',
    endTime: '22:30',
  },
];

export const DISCOVERY_SORT_OPTIONS: Array<{
  value: DiscoverySortOption;
  label: string;
}> = [
  { value: 'featured', label: 'Nổi bật & còn trống' },
  { value: 'availability', label: 'Nhiều giờ trống nhất' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'name', label: 'Tên cơ sở A → Z' },
];

export const DEFAULT_DISCOVERY_PAGE_SIZE = 12;

export function getTodayIsoVn(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function createDefaultDiscoveryParams(dateOverride?: string): DiscoverySearchParams {
  return {
    q: '',
    city: '',
    district: '',
    category: '',
    resourceTypeCode: '',
    date: dateOverride || getTodayIsoVn(),
    startTime: '',
    endTime: '',
    onlyAvailable: false,
    sort: 'featured',
    page: 0,
    size: DEFAULT_DISCOVERY_PAGE_SIZE,
    dynamicFilters: {},
  };
}

export function detectTimeWindowPreset(
  startTime: string,
  endTime: string,
): TimeWindowPresetId {
  if (!startTime && !endTime) return 'all';
  const matched = TIME_WINDOW_PRESETS.find(
    (preset) => preset.startTime === startTime && preset.endTime === endTime,
  );
  return matched ? matched.id : 'custom';
}

export function buildDiscoveryQueryRecord(
  params: DiscoverySearchParams,
): Record<string, string> {
  const query: Record<string, string> = {};
  if (params.q.trim()) query.q = params.q.trim();
  if (params.city.trim()) query.city = params.city.trim();
  if (params.district.trim()) query.district = params.district.trim();
  if (params.category) query.category = params.category;
  if (params.resourceTypeCode.trim()) {
    query.resourceTypeCode = params.resourceTypeCode.trim();
  }
  if (params.date.trim()) query.date = params.date.trim();
  if (params.startTime.trim()) query.startTime = params.startTime.trim();
  if (params.endTime.trim()) query.endTime = params.endTime.trim();
  if (params.onlyAvailable) query.onlyAvailable = 'true';
  if (params.sort && params.sort !== 'featured') query.sort = params.sort;
  if (params.page > 0) query.page = String(params.page);
  if (params.size !== DEFAULT_DISCOVERY_PAGE_SIZE) {
    query.size = String(params.size);
  }

  for (const [key, value] of Object.entries(params.dynamicFilters || {})) {
    const trimmedVal = (value ?? '').trim();
    if (key.trim() && trimmedVal) {
      query[`f_${key.trim()}`] = trimmedVal;
    }
  }

  return query;
}

export function buildDiscoveryHref(params: Partial<DiscoverySearchParams>): string {
  const defaults = createDefaultDiscoveryParams(params.date);
  const merged: DiscoverySearchParams = {
    ...defaults,
    ...params,
    dynamicFilters: params.dynamicFilters ?? {},
  };
  const record = buildDiscoveryQueryRecord(merged);
  // Don't clutter URL with today's default date unless user explicitly chose filters
  if (record.date === getTodayIsoVn() && Object.keys(record).length === 1) {
    return '/tim-san';
  }
  const sp = new URLSearchParams(record);
  const qs = sp.toString();
  return qs ? `/tim-san?${qs}` : '/tim-san';
}

export function parseDiscoverySearchParams(
  raw: Record<string, string | string[] | undefined>,
): DiscoverySearchParams {
  const getOne = (key: string): string => {
    const value = raw[key];
    if (Array.isArray(value)) return (value[0] ?? '').trim();
    return (value ?? '').trim();
  };

  const categoryRaw = getOne('category').toUpperCase();
  const category: ResourceCategory | '' =
    categoryRaw === 'THE_THAO' || categoryRaw === 'HOC_TAP' ? categoryRaw : '';

  const sortRaw = getOne('sort').toLowerCase();
  const allowedSorts: DiscoverySortOption[] = [
    'featured',
    'availability',
    'price_asc',
    'price_desc',
    'name',
  ];
  const sort: DiscoverySortOption = allowedSorts.includes(
    sortRaw as DiscoverySortOption,
  )
    ? (sortRaw as DiscoverySortOption)
    : 'featured';

  const pageParsed = Number.parseInt(getOne('page'), 10);
  const sizeParsed = Number.parseInt(getOne('size'), 10);

  const dateRaw = getOne('date');
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw)
    ? dateRaw
    : getTodayIsoVn();

  const dynamicFilters: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!key.startsWith('f_')) continue;
    const fieldKey = key.slice(2).trim();
    const fieldVal = (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
    if (fieldKey && fieldVal) {
      dynamicFilters[fieldKey] = fieldVal;
    }
  }

  return {
    q: getOne('q'),
    city: getOne('city'),
    district: getOne('district'),
    category,
    resourceTypeCode: getOne('resourceTypeCode').toUpperCase(),
    date: validDate,
    startTime: getOne('startTime'),
    endTime: getOne('endTime'),
    onlyAvailable: getOne('onlyAvailable') === 'true',
    sort,
    page: Number.isFinite(pageParsed) && pageParsed >= 0 ? pageParsed : 0,
    size:
      Number.isFinite(sizeParsed) && sizeParsed >= 1 && sizeParsed <= 50
        ? sizeParsed
        : DEFAULT_DISCOVERY_PAGE_SIZE,
    dynamicFilters,
  };
}

export function resolveVenueCardCover(venue: PublicVenueCardResponse): {
  src: string;
  alt: string;
  isRealPhoto: boolean;
} {
  if (venue.coverImageUrl) {
    return {
      src: resolvePublicImageUrl(venue.coverImageUrl),
      alt: venue.coverImageAlt || `Hình ảnh cơ sở ${venue.name}`,
      isRealPhoto: true,
    };
  }

  const codes = (venue.resourceTypeCodes || []).map((c) => c.toUpperCase());
  let fallback = '/img/landing/venue-badminton.svg';
  if (codes.includes('PICKLEBALL')) {
    fallback = '/img/landing/venue-pickleball.svg';
  } else if (codes.includes('FOOTBALL')) {
    fallback = '/img/landing/venue-football.svg';
  } else if (codes.includes('TENNIS')) {
    fallback = '/img/landing/venue-tennis.svg';
  } else if (
    codes.includes('STUDY_ROOM') ||
    (venue.categories || []).includes('HOC_TAP')
  ) {
    fallback = '/img/landing/venue-study-room.svg';
  } else if (codes.includes('BADMINTON')) {
    fallback = '/img/landing/venue-badminton.svg';
  }

  return {
    src: fallback,
    alt: `Minh họa cơ sở ${venue.name}`,
    isRealPhoto: false,
  };
}

export function formatVndPrice(amount: number | null | undefined): string {
  if (amount == null || !Number.isFinite(amount)) return 'Liên hệ';
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export function formatShortTime(timeStr: string | null | undefined): string {
  if (!timeStr) return '';
  return timeStr.slice(0, 5);
}

export function formatVenueLocationLine(venue: {
  address?: string | null;
  ward?: string | null;
  district?: string | null;
  city?: string | null;
}): string {
  const parts = [venue.address, venue.ward, venue.district, venue.city]
    .map((item) => item?.trim())
    .filter((item): item is string => Boolean(item));
  const unique: string[] = [];
  for (const part of parts) {
    const normalized = part.toLowerCase();
    if (!unique.some((existing) => existing.toLowerCase().includes(normalized))) {
      unique.push(part);
    }
  }
  return unique.join(', ');
}

export function countActiveFilters(params: DiscoverySearchParams): number {
  let count = 0;
  if (params.q.trim()) count++;
  if (params.city.trim()) count++;
  if (params.district.trim()) count++;
  if (params.category) count++;
  if (params.resourceTypeCode.trim()) count++;
  if (params.startTime.trim() || params.endTime.trim()) count++;
  if (params.onlyAvailable) count++;
  count += Object.values(params.dynamicFilters || {}).filter((v) =>
    Boolean(v?.trim()),
  ).length;
  return count;
}
