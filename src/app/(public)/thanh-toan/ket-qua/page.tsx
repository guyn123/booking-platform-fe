import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kết quả thanh toán · ĐặtChỗ',
  robots: {
    index: false,
    follow: false,
  },
};

interface PaymentResultPageProps {
  searchParams: Promise<{
    code?: string;
    status?: string;
    cancel?: string;
    vnp_ResponseCode?: string;
  }>;
}

export default async function PaymentResultPage({
  searchParams,
}: PaymentResultPageProps) {
  const params = await searchParams;
  const bookingCode = params.code?.trim() || null;
  const isCancelled =
    params.cancel === 'true' ||
    params.status?.toUpperCase() === 'CANCELLED' ||
    (params.vnp_ResponseCode != null && params.vnp_ResponseCode !== '00');

  return (
    <main className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-[540px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-8 text-center space-y-5">
        <div
          className={`mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
            isCancelled
              ? 'bg-[#FEF2F2] text-[#B91C1C]'
              : 'bg-[#ECFDF5] text-[#059669]'
          }`}
        >
          {isCancelled ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M9 9L15 15M15 9L9 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M8.5 12.2L10.8 14.5L15.6 9.6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <div>
          <span
            className={`inline-flex rounded-full px-3 py-1 text-[12px] font-bold ${
              isCancelled
                ? 'bg-[#FEF2F2] text-[#B91C1C]'
                : 'bg-[#ECFDF5] text-[#059669]'
            }`}
          >
            {isCancelled ? 'Giao dịch chưa hoàn tất' : 'Đã tiếp nhận thanh toán'}
          </span>

          <h1 className="mt-3 text-[22px] sm:text-[24px] font-extrabold text-[#0F172A]">
            {isCancelled
              ? 'Bạn đã hủy hoặc thanh toán chưa thành công'
              : 'Cảm ơn bạn đã thanh toán đặt chỗ'}
          </h1>

          {bookingCode && (
            <p className="mt-2 text-[14px] text-[#475569]">
              Mã đơn đặt chỗ:{' '}
              <code className="rounded-lg bg-[#EAF6FC] px-2.5 py-0.5 font-mono font-extrabold text-[#1E7EB0]">
                {bookingCode}
              </code>
            </p>
          )}

          <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
            {isCancelled
              ? 'Bạn có thể quay lại tab trang đặt lịch để quét lại mã VietQR (nếu phiên giữ chỗ 10 phút vẫn còn hiệu lực) hoặc chọn khung giờ mới.'
              : 'Hệ thống đang tự động đối soát giao dịch. Hãy quay lại tab trang đặt lịch ban đầu để xem ngay vé QR check-in và đường dẫn tự quản lý đơn.'}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white shadow-xs transition-colors"
          >
            Về trang chủ ĐặtChỗ
          </Link>
        </div>
      </div>
    </main>
  );
}
