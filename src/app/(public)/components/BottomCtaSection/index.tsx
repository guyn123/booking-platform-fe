import Link from "next/link";
import "./index.scss";

export default function BottomCtaSection() {
  return (
    <section className="bottom-cta-section px-5 sm:px-6 py-16 sm:py-20">
      <div className="bottom-cta-divider" aria-hidden="true" />

      <div className="bottom-cta-inner flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="max-w-[680px]">
          <h2 className="text-[32px] sm:text-[40px] xl:text-[44px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
            Đưa lịch cơ sở lên mạng trước ca làm tiếp theo.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-white/85 max-w-[500px]">
            Tạo sân hoặc phòng, đặt giá và nhận link riêng. Không cần tự làm
            website.
          </p>
        </div>

        <div className="shrink-0">
          <Link
            href="/login"
            className="bottom-cta-button inline-flex h-[52px] items-center justify-center px-7 text-[14px] font-bold"
          >
            Tạo trang đặt lịch
          </Link>
        </div>
      </div>
    </section>
  );
}
