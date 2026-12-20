'use client';
import '@ant-design/v5-patch-for-react-19';
import type { ErrorInfo } from 'react';
import { Roboto, Roboto_Mono as RobotoMono } from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ErrorBoundary } from 'react-error-boundary';
import '../i18n';
import './globals.css'; // keep this for variables config from tailwind v4
import '../styles/global.scss';
import ErrorBoundaryFallback from '@/components/common/ErrorBoundaryFallback';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const robotoSans = Roboto({
  variable: '--font-geist-sans',
  subsets: ['latin'],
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
    <html>
      <AntdRegistry>
        <body
          className={`${robotoSans.variable} ${robotoMono.variable} antialiased`}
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
