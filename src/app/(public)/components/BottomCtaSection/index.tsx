import Link from "next/link";
import "./index.scss";

export default function BottomCtaSection() {
  return (
    <section id="doi-tac" className="bg-[#F8FAFC] px-5 sm:px-6 pb-16 sm:pb-20">
      <div className="max-w-[1240px] mx-auto">
        <div className="partner-cta-banner relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/12"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/8"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-[660px]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/18 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-[12px] font-bold text-white">
                Dành cho chủ sân thể thao & phòng học nhóm
              </span>
              <h2 className="mt-4 text-[28px] sm:text-[38px] lg:text-[42px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
                Đưa lịch cơ sở lên mạng trước ca làm tiếp theo.
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.68] text-white/90 max-w-[540px]">
                Khởi tạo cơ sở, cài đặt giờ mở cửa và nhận đường dẫn đặt lịch
                riêng chỉ trong vài phút. Hoàn toàn miễn phí khởi tạo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register"
                className="inline-flex h-[50px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-7 text-[14px] font-bold text-white shadow-lg shadow-[#0F172A]/15 transition-all hover:-translate-y-0.5"
              >
                <span>Tạo trang đặt lịch miễn phí</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <Link
                href="/login"
                className="inline-flex h-[50px] items-center justify-center rounded-xl bg-white hover:bg-[#F8FAFC] px-6 text-[14px] font-bold text-[#0F172A] shadow-sm transition-colors"
              >
                Đăng nhập đối tác
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
