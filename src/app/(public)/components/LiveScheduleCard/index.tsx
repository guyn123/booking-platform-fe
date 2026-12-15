"use client";

import { useState } from "react";
import clsx from "clsx";
import {
  SCHEDULE_HOURS,
  SCHEDULE_ROWS,
  ScheduleSlot,
  SlotVariant,
} from "./schedule-data";
import "./index.scss";

const TOTAL_COLUMNS = SCHEDULE_HOURS.length;

function getSlotClassName(variant: SlotVariant, isSelected: boolean) {
  if (isSelected) {
    return "live-schedule-slot-selected";
  }
  if (variant === "booked") {
    return "live-schedule-slot-booked";
  }
  if (variant === "group") {
    return "live-schedule-slot-group";
  }
  return "live-schedule-slot-available";
}

export default function LiveScheduleCard() {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const selectedSlotInfo = (() => {
    if (!selectedSlotId) return null;
    for (const row of SCHEDULE_ROWS) {
      const found = row.slots.find((slot) => slot.id === selectedSlotId);
      if (found) {
        return { resourceName: row.resourceName, slot: found };
      }
    }
    return null;
  })();

  const handleSlotClick = (slot: ScheduleSlot) => {
    if (slot.variant !== "available") return;
    setSelectedSlotId((prev) => (prev === slot.id ? null : slot.id));
  };

  return (
    <div id="dat-thu" className="live-schedule-card w-full">
      <div className="live-schedule-head flex items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-[18px]">
        <div>
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#14213D] leading-tight">
            Lịch hôm nay
          </h2>
          <p className="text-[12px] sm:text-[13px] text-[#4F5F75] mt-0.5">
            Cơ sở Nguyễn Trãi · Thứ tư, 18/06
          </p>
        </div>

        <span className="live-schedule-pill inline-flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-[#14213D] shrink-0">
          <span
            className="h-2 w-2 rounded-full bg-[#FF6B35]"
            aria-hidden="true"
          />
          Trực tiếp
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[490px]">
          <div className="live-schedule-grid-head grid grid-cols-[84px_1fr] h-[36px]">
            <div aria-hidden="true" />
            <div className="grid grid-cols-5">
              {SCHEDULE_HOURS.map((hour) => (
                <div
                  key={hour}
                  className="flex items-center border-l border-[#CBD5E1] px-2.5 text-[11px] font-medium text-[#4F5F75]"
                >
                  {hour}
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            {SCHEDULE_ROWS.map((row) => (
              <div
                key={row.id}
                className="live-schedule-row grid grid-cols-[84px_1fr] h-[82px]"
              >
                <div className="flex items-center border-r border-[#CBD5E1] px-4 text-[12px] font-bold text-[#14213D]">
                  {row.resourceName}
                </div>

                <div className="relative">
                  <div className="grid h-full grid-cols-5" aria-hidden="true">
                    {SCHEDULE_HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="border-r border-[#E2E8F0] last:border-r-0"
                      />
                    ))}
                  </div>

                  {row.slots.map((slot) => {
                    const isAvailable = slot.variant === "available";
                    const isSelected = selectedSlotId === slot.id;
                    const leftPercent = (slot.startCol / TOTAL_COLUMNS) * 100;
                    const widthPercent = (slot.spanCols / TOTAL_COLUMNS) * 100;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleSlotClick(slot)}
                        disabled={!isAvailable}
                        style={{
                          left: `calc(${leftPercent}% + 5px)`,
                          width: `calc(${widthPercent}% - 10px)`,
                        }}
                        className={clsx(
                          "absolute inset-y-[7px] flex flex-col justify-center px-3 text-left",
                          isAvailable ? "cursor-pointer" : "cursor-default",
                          getSlotClassName(slot.variant, isSelected),
                        )}
                      >
                        <span className="text-[12px] font-bold leading-snug truncate">
                          {isSelected ? "Đang chọn" : slot.title}
                        </span>
                        <span
                          className={clsx(
                            "text-[11px] leading-snug truncate",
                            slot.variant === "booked" || isSelected
                              ? "text-white/90"
                              : "text-[#4F5F75]",
                          )}
                        >
                          {isSelected ? slot.timeRange : slot.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div
              className="pointer-events-none absolute inset-y-0 left-[84px] right-0"
              aria-hidden="true"
            >
              <div className="live-schedule-now-line relative h-full">
                <span className="absolute -top-[4px] -left-[3px] h-2 w-2 rounded-full bg-[#FF6B35]" />
                <span className="live-schedule-now-badge absolute top-[6px] left-[4px] px-1.5 py-[3px] text-[9px] font-bold leading-[1.05] text-center">
                  Bây
                  <br />
                  giờ
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-5 text-[12px] text-[#4F5F75]">
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 bg-[#A8E6D1]"
              aria-hidden="true"
            />
            Còn trống
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 bg-[#FF6B35]"
              aria-hidden="true"
            />
            Đã đặt
          </span>
        </div>

        {selectedSlotInfo ? (
          <span className="text-[12px] font-semibold text-[#2446D8]">
            Đã chọn: {selectedSlotInfo.resourceName} (
            {selectedSlotInfo.slot.timeRange})
          </span>
        ) : (
          <span className="text-[12px] font-semibold text-[#2446D8]">
            Cập nhật vừa xong
          </span>
        )}
      </div>
    </div>
  );
}
