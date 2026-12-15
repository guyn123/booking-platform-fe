import "./index.scss";

const MANUAL_PAIN_POINTS = [
  "Tin Zalo trôi khỏi màn hình",
  "Hai nhân viên nhận cùng một giờ",
  "Khách chờ câu trả lời “còn sân không?”",
];

export default function ComparisonSplitSection() {
  return (
    <section
      id="cach-hoat-dong"
      className="comparison-split grid grid-cols-1 lg:grid-cols-2"
    >
      <div className="comparison-pane-left px-5 sm:px-6 py-14 sm:py-16 lg:py-20">
        <div className="max-w-[588px] mx-auto lg:ml-auto lg:mr-0 lg:pr-12 xl:pr-16">
          <div className="inline-flex items-center gap-3.5">
            <span className="comparison-eyebrow-line" aria-hidden="true" />
            <span className="text-[13px] font-bold text-[#2446D8]">
              Khi lịch nằm trong tin nhắn
            </span>
          </div>

          <h2 className="mt-5 text-[32px] sm:text-[38px] xl:text-[42px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#14213D]">
            Mỗi đơn mới lại là một lần dò sổ.
          </h2>

          <ul className="comparison-pain-list mt-8">
            {MANUAL_PAIN_POINTS.map((point) => (
              <li
                key={point}
                className="comparison-pain-item flex items-center gap-3.5 py-4 text-[14px] text-[#4F5F75]"
              >
                <span
                  className="comparison-pain-badge inline-flex h-6 w-6 shrink-0 items-center justify-center text-[12px] font-bold"
                  aria-hidden="true"
                >
                  ×
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="comparison-pane-right px-5 sm:px-6 py-14 sm:py-16 lg:py-20">
        <div className="max-w-[588px] mx-auto lg:mr-auto lg:ml-0 lg:pl-12 xl:pl-16">
          <div className="inline-flex items-center gap-3.5">
            <span className="comparison-eyebrow-line" aria-hidden="true" />
            <span className="text-[13px] font-bold text-[#2446D8]">
              Khi mọi người dùng chung một lịch
            </span>
          </div>

          <h2 className="mt-5 text-[32px] sm:text-[38px] xl:text-[42px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#14213D]">
            Giờ trống tự nói thay bạn.
          </h2>

          <p className="mt-6 text-[15px] leading-[1.68] text-[#14213D]/80 max-w-[460px]">
            Khách nhìn thấy đúng giờ đang trống. Khi một người giữ chỗ, lịch của
            khách khác và nhân viên cùng đổi ngay lập tức.
          </p>

          <div className="comparison-status-toast mt-8 inline-flex items-center gap-3.5 px-4 py-3">
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center bg-[#2446D8] text-white"
              aria-hidden="true"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M2.5 7.5L5.5 10.5L11.5 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="text-[14px] font-bold text-[#14213D]">
              Sân 02 · 16:30 đã được giữ
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
