export const SITE_NAME = 'ĐặtChỗ';
export const SITE_URL = (
  process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export const DEFAULT_SEO_TITLE =
  'ĐặtChỗ — Lịch trực tuyến cho sân thể thao và phòng học nhóm';

export const DEFAULT_SEO_DESCRIPTION =
  'Thấy giờ trống thực tế. Chạm là giữ chỗ 10 phút chống trùng lịch. Nền tảng đặt sân cầu lông, bóng đá mini, pickleball, tennis và phòng học nhóm.';

/**
 * Tuần tự hóa JSON-LD an toàn, thoát ký tự `<` nhằm ngăn chặn script-tag breakout XSS.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildAbsoluteUrl(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${normalized}`;
}
