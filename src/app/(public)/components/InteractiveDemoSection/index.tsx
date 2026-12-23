"use client";

import Image from "next/image";
import clsx from "clsx";
import { FeaturedVenue, VenueTimeSlot } from "../landing-data";
import "./index.scss";

interface InteractiveDemoSectionProps {
  venues: FeaturedVenue[];
  selectedVenue: FeaturedVenue;
  selectedSlotStart: string;
  selectedDateLabel: string;
  isHeld: boolean;
  onSelectVenue: (venueId: string) => void;
  onSelectSlot: (slotStart: string) => void;
  onHoldSlot: () => void;
}

export default function InteractiveDemoSection({
  venues,
  selectedVenue,
  selectedSlotStart,
  selectedDateLabel,
  isHeld,
  onSelectVenue,
  onSelectSlot,
  onHoldSlot,
}: InteractiveDemoSectionProps) {
  const selectedSlot: VenueTimeSlot =
    selectedVenue.slots.find((slot) => slot.start === selectedSlotStart) ||
    selectedVenue.slots.find((slot) => slot.available) ||
    selectedVenue.slots[0];

  const handleSlotClick = (slot: VenueTimeSlot) => {
    if (!slot.available) return;
    onSelectSlot(slot.start);
  };

  return (
    <section
      id="dat-thu"
      className="interactive-demo-section border-t border-[#E2E8F0] px-5 sm:px-6 py-14 sm:py-18 lg:py-20"
    >
      <div className="max-w-[1240px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#1E7EB0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EB2F33]" />
              Trải nghiệm đặt chỗ trực tiếp
            </span>
            <h2 className="mt-1.5 text-[28px] sm:text-[36px] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#0F172A]">
              Chọn một khung giờ. Xem lịch phản hồi ngay.
            </h2>
          </div>

          <p className="text-[15px] leading-[1.65] text-[#475569] max-w-[460px]">
            Đây là trải nghiệm thực tế khách hàng sẽ dùng: chạm giờ còn trống,
            xem giá rõ ràng và giữ chỗ ngay trong vài giây.
          </p>
        </div>

        {/* Venue Quick Switcher */}
        <div
          className="mt-7 flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Chọn cơ sở đặt thử"
        >
          {venues.slice(0, 4).map((venue) => {
            const isCurrent = venue.id === selectedVenue.id;
            return (
              <button
                key={venue.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => onSelectVenue(venue.id)}
                className={clsx(
                  "shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition-all cursor-pointer border",
                  isCurrent
                    ? "bg-[#329DD2] border-[#329DD2] text-white shadow-xs"
                    : "bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2] hover:text-[#1E7EB0]",
                )}
              >
                {venue.name}
              </button>
            );
          })}
        </div>

        {/* Main Booking Card */}
        <div className="interactive-demo-card mt-5 overflow-hidden rounded-2xl bg-white border border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3.5">
              <Image
                src={selectedVenue.image}
                alt={selectedVenue.imageAlt}
                width={64}
                height={48}
                unoptimized
                className="h-12 w-16 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[18px] font-extrabold text-[#0F172A]">
                    {selectedVenue.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    Còn trống
                  </span>
                </div>
                <p className="text-[13px] text-[#475569] mt-0.5">
                  {selectedVenue.address} · ★ {selectedVenue.rating.toFixed(1)} (
                  {selectedVenue.reviewCount} đánh giá)
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-4 py-2 text-[13px] font-bold text-[#1E7EB0]">
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="3"
                  width="12"
                  height="10.5"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M2 6.5H14M5.2 1.8V4M10.8 1.8V4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span>{selectedDateLabel}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
            {/* Left: Time Slots Picker */}
            <div className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <p className="text-[14px] font-bold text-[#0F172A]">
                  {selectedVenue.courtLabel} · Chọn giờ bắt đầu
                </p>
                <div className="flex items-center gap-4 text-[12px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white border border-[#CBD5E1]" />
                    Còn trống
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#329DD2]" />
                    Đang chọn
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" />
                    Đã đặt
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {selectedVenue.slots.map((slot) => {
                  const isSelected = slot.start === selectedSlot.start;
                  return (
                    <button
                      key={slot.start}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => handleSlotClick(slot)}
                      className={clsx(
                        "flex flex-col items-center justify-center rounded-xl px-3 py-3.5 text-center border transition-all",
                        !slot.available &&
                          "bg-[#F1F5F9] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed",
                        slot.available &&
                          !isSelected &&
                          "bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#329DD2] hover:bg-[#EAF6FC]/55 cursor-pointer",
                        isSelected &&
                          "bg-[#329DD2] border-[#329DD2] text-white shadow-md shadow-[#329DD2]/25 cursor-pointer",
                      )}
                    >
                      <span
                        className={clsx(
                          "text-[15px] font-extrabold",
                          !slot.available && "line-through",
                        )}
                      >
                        {slot.start}
                      </span>
                      <span
                        className={clsx(
                          "mt-0.5 text-[11px] font-semibold",
                          isSelected
                            ? "text-white/95"
                            : !slot.available
                              ? "text-[#94A3B8]"
                              : "text-[#059669]",
                        )}
                      >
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

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {selectedVenue.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 text-[12px] font-medium text-[#475569]"
                  >
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 7.5L5.5 10.5L11.5 4"
                        stroke="#10B981"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Checkout-style Summary */}
            <div className="bg-[#F8FAFC] p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                  Tóm tắt lượt đặt chỗ
                </p>

                <div className="mt-3 rounded-xl bg-white border border-[#E2E8F0] p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FC] text-[#1E7EB0]">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.6" />
                        <path
                          d="M8 4.8V8.2L10.3 9.7"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[15px] font-extrabold text-[#0F172A]">
                        {selectedSlot.start} – {selectedSlot.end}
                      </p>
                      <p className="text-[12px] text-[#475569]">
                        {selectedDateLabel} · {selectedVenue.courtLabel}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#475569]">Giá khung giờ</span>
                      <span className="font-bold text-[#0F172A]">
                        {selectedVenue.priceFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#475569]">Phí giữ chỗ online</span>
                      <span className="font-bold text-[#059669]">Miễn phí</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#0F172A]">
                      Tổng tạm tính
                    </span>
                    <span className="text-[19px] font-extrabold text-[#0F172A]">
                      {selectedVenue.priceFormatted}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                {isHeld && (
                  <div
                    role="status"
                    className="mb-3 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 px-3.5 py-2.5 text-[12px] font-semibold text-[#059669]"
                  >
                    Đã khóa tạm khung giờ {selectedSlot.start} – {selectedSlot.end} cho bạn trong 10 phút!
                  </div>
                )}

                <button
                  type="button"
                  onClick={onHoldSlot}
                  className="w-full h-[48px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-[14px] font-bold text-white shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  {isHeld
                    ? `Đã giữ ${selectedSlot.start} – ${selectedSlot.end}`
                    : "Giữ chỗ trong 10 phút"}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-[#64748B]">
                  Chưa cần thanh toán ngay · Miễn phí hủy trước 2 giờ
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
