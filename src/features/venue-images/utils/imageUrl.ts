import Config from '@/config';

/**
 * Chuẩn hóa URL ảnh từ Backend:
 * - Nếu là URL tuyệt đối (ví dụ CDN Cloud R2/Cloudinary sau này) -> giữ nguyên.
 * - Nếu là đường dẫn tương đối (/api/v1/public/images/{id}) -> ghép origin Backend.
 */
export function resolvePublicImageUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const apiBase = Config.NETWORK_CONFIG.API_BASE_URL.replace(/\/+$/, '');
  const origin = apiBase.replace(/\/api\/v1$/i, '');
  return trimmed.startsWith('/') ? `${origin}${trimmed}` : `${origin}/${trimmed}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
