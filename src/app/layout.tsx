'use client';
import '@ant-design/v5-patch-for-react-19';
import type { ErrorInfo } from 'react';
import {
  Plus_Jakarta_Sans as PlusJakartaSans,
  Roboto_Mono as RobotoMono,
} from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ErrorBoundary } from 'react-error-boundary';
import '../i18n';
import './globals.css'; // keep this for variables config from tailwind v4
import '../styles/global.scss';
import ErrorBoundaryFallback from '@/components/common/ErrorBoundaryFallback';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const plusJakartaSans = PlusJakartaSans({
  variable: '--font-plus-jakarta',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
});

const robotoMono = RobotoMono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const logError = (error: unknown, info: ErrorInfo) => {
  // Do something with the error, e.g. log to an external API
  error;
  info;
};

const queryClient = new QueryClient();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <AntdRegistry>
        <body
          className={`${plusJakartaSans.variable} ${robotoMono.variable} antialiased bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-plus-jakarta),sans-serif]`}
        >
          <ErrorBoundary
            fallbackRender={ErrorBoundaryFallback}
            onError={logError}
          >
            <QueryClientProvider client={queryClient}>
              {children}
            </QueryClientProvider>
          </ErrorBoundary>
        </body>
      </AntdRegistry>
    </html>
  );
}
