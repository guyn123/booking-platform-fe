import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthPageShell } from '@/features/auth/components/AuthPageShell';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Đặt lại mật khẩu | ĐặtChỗ',
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthPageShell mode="reset-password">
      <Suspense
        fallback={
          <div
            role="status"
            aria-busy="true"
            className="w-full max-w-[460px] h-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm animate-pulse"
          />
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthPageShell>
  );
}
