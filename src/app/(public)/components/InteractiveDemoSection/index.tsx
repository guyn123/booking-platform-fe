"use client";

import { useState } from "react";
import clsx from "clsx";
import "./index.scss";

interface DemoTimeSlot {
  start: string;
  end: string;
  available: boolean;
}

const DEMO_SLOTS: DemoTimeSlot[] = [
  { start: "08:00", end: "09:00", available: false },
  { start: "09:30", end: "10:30", available: true },
  { start: "11:00", end: "12:00", available: true },
  { start: "13:30", end: "14:30", available: false },
  { start: "15:00", end: "16:00", available: true },
  { start: "16:30", end: "17:30", available: true },
  { start: "18:00", end: "19:00", available: true },
  { start: "19:30", end: "20:30", available: true },
];

export default function InteractiveDemoSection() {
  const [selectedStart, setSelectedStart] = useState<string>("16:30");
  const [isHeld, setIsHeld] = useState<boolean>(false);

  const selectedSlot =
    DEMO_SLOTS.find((slot) => slot.start === selectedStart) || DEMO_SLOTS[5];

  const handleSelectSlot = (slot: DemoTimeSlot) => {
    if (!slot.available) return;
    setSelectedStart(slot.start);
    setIsHeld(false);
  };

  return (
    <section className="interactive-demo-section px-5 sm:px-6 py-16 sm:py-20 lg:py-24">
      <div className="interactive-demo-inner">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-6">
            <h2 className="text-[34px] sm:text-[42px] xl:text-[46px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
              Chọn một giờ.
              <br />
              Xem lịch phản hồi.
            </h2>
          </div>

          <div className="lg:col-span-6">
            <p className="text-[15px] leading-[1.68] text-[#CBD5E1] max-w-[450px] lg:ml-auto">
              Đây là trải nghiệm mà khách của bạn sẽ dùng: không gọi điện, không
              chờ xác nhận qua tin nhắn.
            </p>
          </div>
        </div>

        <div className="interactive-demo-card mt-12 mr-2 sm:mr-3">
          <div className="interactive-demo-card-head flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-5">
            <div>
              <h3 className="text-[19px] font-bold text-[#14213D]">
                Sân cầu lông FitZone
              </h3>
              <p className="text-[13px] text-[#4F5F75] mt-0.5">
                124 Nguyễn Trãi, Thanh Xuân
              </p>
            </div>

            <span className="interactive-demo-date-pill inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-semibold">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="2.5"
                  width="11"
                  height="9.5"
                  stroke="#14213D"
                  strokeWidth="1.4"
                />
                <path
                  d="M1.5 5.5H12.5M4.5 1.5V3.5M9.5 1.5V3.5"
                  stroke="#14213D"
                  strokeWidth="1.4"
                />
              </svg>
              <span>Thứ tư, 18 tháng 6</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
            <div className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#CBD5E1]">
              <p className="text-[13px] font-bold text-[#14213D] mb-4">
                Sân 02 · Chọn giờ bắt đầu
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DEMO_SLOTS.map((slot) => {
                  const isSelected = slot.start === selectedStart;
                  return (
                    <button
                      key={slot.start}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => handleSelectSlot(slot)}
                      className={clsx(
                        "flex flex-col items-center justify-center px-3 py-3.5 text-center",
                        !slot.available &&
                          "demo-slot-disabled cursor-not-allowed",
                        slot.available &&
                          !isSelected &&
                          "demo-slot-available cursor-pointer",
                        isSelected && "demo-slot-selected cursor-pointer",
                      )}
                    >
                      <span
                        className={clsx(
                          "text-[15px] font-bold",
                          !slot.available && "line-through",
                        )}
                      >
                        {slot.start}
                      </span>
                      <span className="mt-1 text-[11px]">
                        {!slot.available
                          ? "Đã đặt"
                          : isSelected
                            ? "Đang chọn"
                            : "Còn trống"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-semibold text-[#4F5F75]">
                  Lịch bạn đang chọn
                </p>

                <div className="mt-3 pb-4 border-b border-[#E2E8F0] flex items-start gap-2.5">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="8"
                      cy="8"
                      r="6.2"
                      stroke="#2446D8"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M8 4.8V8.2L10.2 9.6"
                      stroke="#2446D8"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div>
                    <p className="text-[15px] font-bold text-[#14213D]">
                      {selectedSlot.start} – {selectedSlot.end}
                    </p>
                    <p className="text-[12px] text-[#4F5F75] mt-0.5">
                      Thứ tư, 18/06
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-center justify-between text-[13px]">
                  <span className="text-[#4F5F75]">Giá sân / giờ</span>
                  <span className="text-[15px] font-bold text-[#14213D]">
                    120.000đ
                  </span>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsHeld(true)}
                  className="demo-hold-btn w-full h-[46px] text-[14px] font-bold cursor-pointer"
                >
                  {isHeld
                    ? `Đã giữ ${selectedSlot.start} – ${selectedSlot.end}`
                    : "Giữ chỗ trong 10 phút"}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-[#4F5F75]">
                  {isHeld
                    ? "Khung giờ đang được giữ tạm cho bạn"
                    : "Chưa cần thanh toán ở bước này"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
