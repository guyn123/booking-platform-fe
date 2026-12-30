import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AcceptInviteView } from '@/features/staff/components/AcceptInviteView';

export const metadata: Metadata = {
  title: 'Chấp nhận lời mời nhân viên · ĐặtChỗ',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AcceptInvitePage() {
  return (
    <main className="min-h-[78vh] bg-[#F8FAFC] flex items-center justify-center px-5 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-[500px] h-80 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
        }
      >
        <AcceptInviteView />
      </Suspense>
    </main>
  );
}
