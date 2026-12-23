"use client";

import { useState } from "react";
import clsx from "clsx";
import "./index.scss";

type AudienceTab = "customer" | "owner";

interface FeatureCardItem {
  code: string;
  title: string;
  description: string;
  icon: "search" | "shield" | "qr" | "calendar" | "lock" | "chart";
}

const CUSTOMER_FEATURES: FeatureCardItem[] = [
  {
    code: "Bước 01",
    title: "Tìm theo nơi và giờ bạn cần",
    description:
      "Lọc nhanh theo bộ môn, quận và khung giờ trống thực tế để không phải gọi hỏi từng nơi.",
    icon: "search",
  },
  {
    code: "Bước 02",
    title: "Giữ chỗ tức thì không trùng",
    description:
      "Khung giờ được khóa ngay khi bạn xác nhận, hiển thị rõ giá sân và điều kiện hủy.",
    icon: "shield",
  },
  {
    code: "Bước 03",
    title: "Một mã để check-in vào sân",
    description:
      "Lưu lịch đã đặt trong tài khoản cùng địa chỉ và mã check-in gọn gàng trên điện thoại.",
    icon: "qr",
  },
];

const OWNER_FEATURES: FeatureCardItem[] = [
  {
    code: "Công cụ 01",
    title: "Lịch tổng trực quan theo từng sân",
    description:
      "Quản lý toàn bộ sân, phòng và khung giờ trong một bảng duy nhất, giảm nhầm lẫn ca làm.",
    icon: "calendar",
  },
  {
    code: "Công cụ 02",
    title: "Khóa giờ hoặc đặt hộ linh hoạt",
    description:
      "Chủ động giữ lịch cho khách quen, giải đấu nội bộ hoặc khung giờ bảo trì chỉ với vài chạm.",
    icon: "lock",
  },
  {
    code: "Công cụ 03",
    title: "Theo dõi lượt đặt và tỷ lệ lấp đầy",
    description:
      "Nắm rõ khung giờ vàng, lượt đặt mỗi ngày và nhận link đặt lịch riêng cho cơ sở của bạn.",
    icon: "chart",
  },
];

function FeatureIcon({ icon }: { icon: FeatureCardItem["icon"] }) {
  if (icon === "search") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="5.5" stroke="#1E7EB0" strokeWidth="1.8" />
        <path d="M13.5 13.5L17 17" stroke="#1E7EB0" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === "shield") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 2.5L16.5 5V9.8C16.5 13.8 13.7 16.9 10 18C6.3 16.9 3.5 13.8 3.5 9.8V5L10 2.5Z"
          stroke="#1E7EB0"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M7.2 10L9.1 11.9L13 8"
          stroke="#1E7EB0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (icon === "qr") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="5.5" height="5.5" rx="1.2" stroke="#1E7EB0" strokeWidth="1.7" />
        <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2" stroke="#1E7EB0" strokeWidth="1.7" />
        <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2" stroke="#1E7EB0" strokeWidth="1.7" />
        <path d="M11.5 11.5H14V14H11.5V11.5ZM14 14H17V17H14V14Z" stroke="#1E7EB0" strokeWidth="1.6" />
      </svg>
    );
  }
  if (icon === "calendar") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="14" height="13" rx="2.5" stroke="#1E7EB0" strokeWidth="1.8" />
        <path d="M3 8.5H17M7 2.5V5M13 2.5V5" stroke="#1E7EB0" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === "lock") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="4" y="9" width="12" height="8" rx="2" stroke="#1E7EB0" strokeWidth="1.8" />
        <path d="M7 9V6.3C7 4.4 8.3 3 10 3C11.7 3 13 4.4 13 6.3V9" stroke="#1E7EB0" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3.5 16H16.5M6.5 12.8V9.5M10 12.8V6.2M13.5 12.8V4" stroke="#1E7EB0" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function TwoSidesSection() {
  const [activeTab, setActiveTab] = useState<AudienceTab>("customer");
  const items = activeTab === "customer" ? CUSTOMER_FEATURES : OWNER_FEATURES;

  return (
    <section id="tinh-nang" className="two-sides-section px-5 sm:px-6 py-14 sm:py-18 lg:py-20">
      <div className="max-w-[1240px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#1E7EB0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EB2F33]" />
              Hai phía · Một luồng đặt chỗ thống nhất
            </span>
            <h2 className="mt-1.5 text-[28px] sm:text-[36px] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#0F172A]">
              Đúng công cụ cho từng vai trò
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Chọn đối tượng sử dụng"
            className="inline-flex self-start lg:self-auto rounded-full bg-white border border-[#E2E8F0] p-1.5 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "customer"}
              onClick={() => setActiveTab("customer")}
              className={clsx(
                "rounded-full px-5 py-2.5 text-[13px] font-bold transition-all cursor-pointer",
                activeTab === "customer"
                  ? "bg-[#329DD2] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A]",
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
                "rounded-full px-5 py-2.5 text-[13px] font-bold transition-all cursor-pointer",
                activeTab === "owner"
                  ? "bg-[#329DD2] text-white shadow-xs"
                  : "text-[#475569] hover:text-[#0F172A]",
              )}
            >
              Tôi quản lý cơ sở
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-7 shadow-xs hover:shadow-md hover:shadow-[#0F172A]/[0.05] transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF6FC]">
                  <FeatureIcon icon={item.icon} />
                </span>
                <span className="rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 text-[11px] font-bold text-[#64748B]">
                  {item.code}
                </span>
              </div>

              <h3 className="mt-5 text-[17px] font-extrabold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.68] text-[#475569]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
