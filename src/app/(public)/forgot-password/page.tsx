import type { Metadata } from 'next';
import { AuthPageShell } from '@/features/auth/components/AuthPageShell';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Quên mật khẩu | ĐặtChỗ',
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthPageShell mode="forgot-password">
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
