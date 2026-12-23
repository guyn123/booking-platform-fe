import Link from 'next/link';
import BookingBrandMark from '@/components/common/BookingBrandMark';

interface AuthPageShellProps {
  mode: 'login' | 'register';
  children: React.ReactNode;
}

const AUTH_PROMISES = [
  {
    title: 'Giờ trống cập nhật theo thời gian thực',
    description: 'Nhìn thấy lịch sân và phòng thực tế, không cần gọi hỏi xác nhận.',
  },
  {
    title: 'Giữ chỗ tức thì, không trùng lịch',
    description: 'Khóa khung giờ ngay khi xác nhận và nhận mã check-in trên máy.',
  },
  {
    title: 'Một tài khoản cho cả khách & chủ cơ sở',
    description: 'Đặt sân nhanh hoặc mở trang đặt lịch miễn phí cho cơ sở của bạn.',
  },
];

export function AuthPageShell({ mode, children }: AuthPageShellProps) {
  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1240px] mx-auto h-[68px] px-5 sm:px-6 flex items-center justify-between gap-4">
          <BookingBrandMark tone="dark" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13.5px] font-semibold text-[#475569] hover:text-[#1E7EB0] hover:bg-[#EAF6FC]/60 transition-colors"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Quay lại trang chủ</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-6 py-10 sm:py-14">
        <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
          <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#166EA0] via-[#329DD2] to-[#56B8E6] p-10 text-white flex-col justify-between shadow-xl shadow-[#166EA0]/20">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/12"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -left-20 -bottom-24 h-72 w-72 rounded-full bg-white/10"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/18 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-[12px] font-bold">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#EB2F33] ring-2 ring-white/80"
                  aria-hidden="true"
                />
                {isLogin
                  ? 'Chào mừng trở lại ĐặtChỗ'
                  : 'Bắt đầu miễn phí cùng ĐặtChỗ'}
              </span>

              <h2 className="mt-5 text-[34px] font-extrabold leading-[1.12] tracking-[-0.03em]">
                {isLogin
                  ? 'Quản lý lịch chơi và cơ sở chỉ trong một nơi.'
                  : 'Đặt sân nhanh. Mở trang đặt lịch chỉ trong 5 phút.'}
              </h2>

              <p className="mt-3.5 text-[15px] leading-[1.68] text-white/90">
                {isLogin
                  ? 'Theo dõi lịch đã đặt, kiểm tra giờ trống yêu thích hoặc vận hành hệ thống sân thể thao và phòng học nhóm của bạn.'
                  : 'Tạo tài khoản ngay để giữ khung giờ đẹp không trùng lịch hoặc thiết lập trang đặt chỗ riêng cho cơ sở.'}
              </p>

              <ul className="mt-8 space-y-4">
                {AUTH_PROMISES.map(item => (
                  <li
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl bg-white/12 backdrop-blur-xs border border-white/18 p-4"
                  >
                    <span
                      className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#1E7EB0]"
                      aria-hidden="true"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M2.8 7.3L5.6 10.1L11.2 4.3"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-white/85">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-8 pt-5 border-t border-white/20 flex items-center justify-between text-[12.5px] text-white/85">
              <span>Hà Nội · TP.HCM · Đang mở rộng</span>
              <span className="font-bold text-white">Hỗ trợ 24/7</span>
            </div>
          </aside>

          <div className="lg:col-span-6 flex items-center justify-center">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
