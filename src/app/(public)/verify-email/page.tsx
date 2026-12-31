import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthPageShell } from '@/features/auth/components/AuthPageShell';
import { VerifyEmailForm } from '@/features/auth/components/VerifyEmailForm';

export const metadata: Metadata = {
  title: 'Xác thực email OTP | ĐặtChỗ',
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthPageShell mode="verify-email">
      <Suspense
        fallback={
          <div
            role="status"
            aria-busy="true"
            className="w-full max-w-[460px] h-[420px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm animate-pulse"
          />
        }
      >
        <VerifyEmailForm />
      </Suspense>
    </AuthPageShell>
  );
}
