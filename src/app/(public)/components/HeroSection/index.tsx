import LiveScheduleCard from "../LiveScheduleCard";
import "./index.scss";

const HERO_CHECKS = ["Không phí khởi tạo", "Dùng thử 14 ngày"];

export default function HeroSection() {
  return (
    <section className="hero-section w-full overflow-x-clip">
      <div className="hero-section-center-line" aria-hidden="true" />

      <div className="hero-section-inner px-5 sm:px-6 py-12 sm:py-16 lg:py-[72px]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,634px)] gap-10 lg:gap-12 xl:gap-[58px] items-center">
          <div className="max-w-[520px]">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="1"
                  y="1.5"
                  width="12"
                  height="11"
                  rx="1.5"
                  stroke="#14213D"
                  strokeWidth="1.6"
                />
                <rect x="7.5" y="7" width="3" height="3" fill="#14213D" />
              </svg>
              <span className="text-[13px] font-semibold text-[#14213D]">
                12 cơ sở đang nhận đặt chỗ
              </span>
            </div>

            <h1 className="text-[36px] sm:text-[48px] xl:text-[56px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#14213D] mb-6">
              Thấy giờ trống.
              <br />
              Chạm là giữ chỗ.
            </h1>

            <p className="text-[15px] sm:text-[16px] leading-[1.68] text-[#4F5F75] max-w-[448px] mb-8">
              Một lịch trực tuyến cho sân thể thao và phòng học nhóm. Khách tự
              đặt trong vài phút; chủ cơ sở không còn rà tin nhắn để tránh trùng
              giờ.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-7">
              <a
                href="#dat-thu"
                className="hero-cta-primary inline-flex h-[52px] items-center justify-center gap-2.5 px-6 text-[14px] font-semibold"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="6.5"
                    cy="6.5"
                    r="4.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M10 10L13.5 13.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="square"
                  />
                </svg>
                <span>Tìm sân hoặc phòng</span>
              </a>

              <a
                href="#tinh-nang"
                className="hero-cta-secondary inline-flex h-[52px] items-center justify-center px-6 text-[14px] font-semibold"
              >
                Tạo lịch cho cơ sở
              </a>
            </div>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#4F5F75]">
              {HERO_CHECKS.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 7.5L5.5 10.5L11.5 4"
                      stroke="#2446D8"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
            <LiveScheduleCard />
          </div>
        </div>
      </div>
    </section>
  );
}
