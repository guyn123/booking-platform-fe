import { Plus_Jakarta_Sans as PlusJakartaSans } from 'next/font/google';
import type { Metadata } from 'next';
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';

const plusJakartaSans = PlusJakartaSans({
  variable: '--font-plus-jakarta',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_SEO_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_SEO_DESCRIPTION,
  keywords: [
    'đặt sân cầu lông',
    'đặt sân bóng đá mini',
    'đặt sân pickleball',
    'đặt phòng học nhóm',
    'lịch sân trống trực tuyến',
    'ĐặtChỗ',
  ],
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: SITE_NAME,
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
  },
};

export default function PublicRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${plusJakartaSans.variable} min-h-screen bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-plus-jakarta),sans-serif]`}
    >
      {children}
    </div>
  );
}
