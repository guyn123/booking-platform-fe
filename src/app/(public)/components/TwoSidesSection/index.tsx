"use client";

import { useState } from "react";
import clsx from "clsx";
import "./index.scss";

type AudienceTab = "customer" | "owner";

interface FeatureRow {
  code: string;
  title: string;
  description: string;
  icon: "search" | "shield" | "qr" | "calendar" | "lock" | "chart";
}

const CUSTOMER_ROWS: FeatureRow[] = [
  {
    code: "01",
    title: "Tìm theo nơi và giờ",
    description: "Chỉ hiện những sân, phòng thực sự còn trống lúc bạn cần.",
    icon: "search",
  },
  {
    code: "02",
    title: "Giữ chỗ không trùng",
    description: "Khung giờ được khóa ngay khi bạn xác nhận đặt chỗ.",
    icon: "shield",
  },
  {
    code: "03",
    title: "Một mã để check-in",
    description: "Xác nhận, thanh toán và mã vào sân nằm cùng một chỗ.",
    icon: "qr",
  },
];

const OWNER_ROWS: FeatureRow[] = [
  {
    code: "01",
    title: "Lịch tổng theo từng sân",
    description: "Xem toàn bộ sân, phòng và khung giờ trong một bảng duy nhất.",
    icon: "calendar",
  },
  {
    code: "02",
    title: "Khóa giờ hoặc đặt hộ nhanh",
    description: "Chủ động giữ lịch cho khách quen, giải đấu hoặc bảo trì sân.",
    icon: "lock",
  },
  {
    code: "03",
    title: "Theo dõi lượt đặt và doanh thu",
    description:
      "Nắm tỷ lệ lấp đầy và lịch sử đặt chỗ theo từng ngày, từng tuần.",
    icon: "chart",
  },
];

function FeatureIcon({ icon }: { icon: FeatureRow["icon"] }) {
  if (icon === "search") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="8" cy="8" r="5" stroke="#2446D8" strokeWidth="1.7" />
        <path
          d="M12 12L15.5 15.5"
          stroke="#2446D8"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (icon === "shield") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          d="M9 2L15 4.5V8.8C15 12.4 12.4 15.3 9 16.2C5.6 15.3 3 12.4 3 8.8V4.5L9 2Z"
          stroke="#2446D8"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 9L8.3 10.8L11.8 7.3"
          stroke="#2446D8"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (icon === "qr") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect
          x="2.5"
          y="2.5"
          width="5"
          height="5"
          stroke="#2446D8"
          strokeWidth="1.6"
        />
        <rect
          x="10.5"
          y="2.5"
          width="5"
          height="5"
          stroke="#2446D8"
          strokeWidth="1.6"
        />
        <rect
          x="2.5"
          y="10.5"
          width="5"
          height="5"
          stroke="#2446D8"
          strokeWidth="1.6"
        />
        <path
          d="M10.5 10.5H13V13H10.5V10.5ZM13 13H15.5V15.5H13V13ZM10.5 15.5H12.5"
          stroke="#2446D8"
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  if (icon === "calendar") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect
          x="2.5"
          y="3.5"
          width="13"
          height="12"
          stroke="#2446D8"
          strokeWidth="1.7"
        />
        <path
          d="M2.5 7.5H15.5M6 2V4.5M12 2V4.5"
          stroke="#2446D8"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (icon === "lock") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect
          x="3.5"
          y="8"
          width="11"
          height="7.5"
          stroke="#2446D8"
          strokeWidth="1.7"
        />
        <path
          d="M6 8V5.5C6 3.8 7.3 2.5 9 2.5C10.7 2.5 12 3.8 12 5.5V8"
          stroke="#2446D8"
          strokeWidth="1.7"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M3 14.5H15M5.5 11.5V8.5M9 11.5V5.5M12.5 11.5V3.5"
        stroke="#2446D8"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TwoSidesSection() {
  const [activeTab, setActiveTab] = useState<AudienceTab>("customer");
  const rows = activeTab === "customer" ? CUSTOMER_ROWS : OWNER_ROWS;

  return (
    <section
      id="tinh-nang"
      className="two-sides-section px-5 sm:px-6 py-16 sm:py-20 lg:py-24"
    >
      <div className="two-sides-inner">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-3.5">
              <span className="two-sides-eyebrow-line" aria-hidden="true" />
              <span className="text-[13px] font-bold text-[#2446D8]">
                Hai phía, một luồng đặt chỗ
              </span>
            </div>

            <h2 className="mt-5 text-[32px] sm:text-[40px] xl:text-[44px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#14213D]">
              Đúng công cụ cho từng người.
            </h2>
          </div>

          <div className="lg:col-span-6">
            <p className="text-[15px] leading-[1.68] text-[#4F5F75] max-w-[480px] lg:ml-auto">
              Khách chỉ cần tìm và đặt. Chủ cơ sở có đủ dữ liệu để vận hành,
              nhưng không cần học một hệ thống phức tạp.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <div className="flex flex-wrap items-end" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "customer"}
              onClick={() => setActiveTab("customer")}
              className={clsx(
                "px-6 py-3 text-[13px] font-bold transition-colors cursor-pointer",
                activeTab === "customer"
                  ? "two-sides-tab-active"
                  : "two-sides-tab-idle",
              )}
            >
              Tôi cần đặt chỗ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "owner"}
              onClick={() => setActiveTab("owner")}
              className={clsx(
                "px-6 py-3 text-[13px] font-semibold transition-colors cursor-pointer",
                activeTab === "owner"
                  ? "two-sides-tab-active"
                  : "two-sides-tab-idle",
              )}
            >
              Tôi quản lý cơ sở
            </button>
          </div>

          <div className="two-sides-table">
            {rows.map((row) => (
              <div
                key={row.code}
                className="two-sides-row grid grid-cols-1 md:grid-cols-[72px_1fr]"
              >
                <div className="hidden md:flex items-center justify-center border-r border-[#CBD5E1] text-[12px] font-medium text-[#4F5F75]">
                  {row.code}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6 items-center px-5 sm:px-7 py-6 sm:py-7">
                  <div className="flex items-center gap-4">
                    <span
                      className="inline-flex shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <FeatureIcon icon={row.icon} />
                    </span>
                    <h3 className="text-[16px] font-bold text-[#14213D]">
                      {row.title}
                    </h3>
                  </div>

                  <p className="text-[14px] leading-relaxed text-[#4F5F75] pl-8 md:pl-0">
                    {row.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
