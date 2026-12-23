import "./index.scss";

interface TrustItem {
  id: string;
  title: string;
  description: string;
  icon: "clock" | "shield" | "price" | "ticket";
}

const TRUST_ITEMS: TrustItem[] = [
  {
    id: "realtime",
    title: "Giờ trống cập nhật tức thì",
    description:
      "Thấy đúng sân và phòng còn trống ngay lúc bạn cần — không cần nhắn Zalo chờ xác nhận.",
    icon: "clock",
  },
  {
    id: "nolap",
    title: "Khóa lịch không trùng giờ",
    description:
      "Vừa chạm giữ chỗ, lịch được khóa đồng bộ trên cả phía khách đặt lẫn nhân viên cơ sở.",
    icon: "shield",
  },
  {
    id: "transparent",
    title: "Giá minh bạch từng khung giờ",
    description:
      "Hiển thị rõ giá sân theo giờ cao điểm và giờ thường trước khi chốt, không phí ẩn.",
    icon: "price",
  },
  {
    id: "checkin",
    title: "Mã check-in ngay trên máy",
    description:
      "Thông tin cơ sở, khung giờ và mã vào sân nằm gọn một chỗ để bạn check-in nhanh trong 1 chạm.",
    icon: "ticket",
  },
];

function TrustIcon({ icon }: { icon: TrustItem["icon"] }) {
  if (icon === "clock") {
    return (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="8" stroke="#1E7EB0" strokeWidth="1.8" />
        <path d="M11 6.8V11.3L14 13.2" stroke="#1E7EB0" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === "shield") {
    return (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path
          d="M11 2.5L18 5.2V10.4C18 14.8 15 18.2 11 19.5C7 18.2 4 14.8 4 10.4V5.2L11 2.5Z"
          stroke="#1E7EB0"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8 11L10.1 13.1L14.2 9"
          stroke="#EB2F33"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (icon === "price") {
    return (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="16" height="12" rx="3" stroke="#1E7EB0" strokeWidth="1.8" />
        <path d="M3 9.2H19" stroke="#1E7EB0" strokeWidth="1.8" />
        <circle cx="7.5" cy="13" r="1.2" fill="#EB2F33" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="3.5" y="4" width="15" height="14" rx="2.5" stroke="#1E7EB0" strokeWidth="1.8" />
      <path d="M7.5 8.5H14.5M7.5 12H12" stroke="#1E7EB0" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14.5" cy="13.5" r="1.5" fill="#10B981" />
    </svg>
  );
}

export default function ComparisonSplitSection() {
  return (
    <section
      id="cach-hoat-dong"
      className="trust-value-section border-y border-[#E2E8F0] px-5 sm:px-6 py-14 sm:py-16"
    >
      <div className="max-w-[1240px] mx-auto">
        <div className="max-w-[640px]">
          <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#1E7EB0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EB2F33]" />
            Cam kết trải nghiệm ĐặtChỗ
          </span>
          <h2 className="mt-1.5 text-[26px] sm:text-[34px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
            Đặt sân và phòng nhanh như đặt vé du lịch
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_ITEMS.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-6 transition-all hover:bg-white hover:shadow-md hover:shadow-[#0F172A]/[0.04]"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF6FC]">
                <TrustIcon icon={item.icon} />
              </div>
              <h3 className="mt-4 text-[16px] font-bold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#475569]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
