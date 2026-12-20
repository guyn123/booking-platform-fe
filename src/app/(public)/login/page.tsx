import { Suspense } from 'react';
import Link from 'next/link';
import BookingBrandMark from '@/components/common/BookingBrandMark';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
      <header className="bg-[#F4F8FB] border-b-2 border-[#14213D]">
        <div className="max-w-[1224px] mx-auto h-[64px] md:h-[70px] px-5 sm:px-6 flex items-center justify-between">
          <BookingBrandMark />
          <Link
            href="/"
            className="text-[14px] font-semibold text-[#14213D] hover:text-[#2446D8] transition-colors"
          >
            Quay lại trang chủ
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <Suspense
          fallback={
            <div
              role="status"
              aria-busy="true"
              className="w-full max-w-[440px] h-[420px] bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] animate-pulse"
            />
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
