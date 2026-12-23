import { Suspense } from 'react';
import { AuthPageShell } from '@/features/auth/components/AuthPageShell';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <AuthPageShell mode="login">
      <Suspense
        fallback={
          <div
            role="status"
            aria-busy="true"
            aria-label="Đang tải biểu mẫu đăng nhập"
            className="w-full max-w-[460px] h-[440px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm animate-pulse"
          />
        }
      >
        <LoginForm />
      </Suspense>
    </AuthPageShell>
  );
}
