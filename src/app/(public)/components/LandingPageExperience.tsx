"use client";

import { useMemo, useState } from "react";
import BookingFooter from "./BookingFooter";
import BookingHeader from "./BookingHeader";
import BottomCtaSection from "./BottomCtaSection";
import ComparisonSplitSection from "./ComparisonSplitSection";
import HeroSection, { HeroSearchFilters } from "./HeroSection";
import InteractiveDemoSection from "./InteractiveDemoSection";
import TwoSidesSection from "./TwoSidesSection";
import VenueShowcaseSection from "./VenueShowcaseSection";
import {
  DISTRICT_OPTIONS,
  FEATURED_VENUES,
  matchesTimeRange,
  TIME_RANGE_OPTIONS,
  VenueCategoryId,
} from "./landing-data";

const DEFAULT_DATE = "2026-06-18";

function formatVietnameseDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return "Hôm nay";
  const [year, month, day] = parts.map(Number);
  if (!year || !month || !day) return "Hôm nay";

  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const weekdayNames = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy",
  ];
  const weekday = weekdayNames[dateObj.getUTCDay()] ?? "Hôm nay";
  return `${weekday}, ${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}`;
}

export default function LandingPageExperience() {
  const [filters, setFilters] = useState<HeroSearchFilters>({
    category: "all",
    district: DISTRICT_OPTIONS[0],
    date: DEFAULT_DATE,
    timeRange: TIME_RANGE_OPTIONS[0],
  });

  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    FEATURED_VENUES[0].id,
  );
  const [selectedSlotStart, setSelectedSlotStart] = useState<string>("16:30");
  const [isHeld, setIsHeld] = useState<boolean>(false);

  const filteredVenues = useMemo(() => {
    return FEATURED_VENUES.filter((venue) => {
      if (filters.category !== "all" && venue.category !== filters.category) {
        return false;
      }
      if (
        filters.district !== DISTRICT_OPTIONS[0] &&
        venue.district !== filters.district
      ) {
        return false;
      }
      if (filters.timeRange !== TIME_RANGE_OPTIONS[0]) {
        const hasMatchingAvailableSlot = venue.slots.some(
          (slot) =>
            slot.available && matchesTimeRange(slot.start, filters.timeRange),
        );
        if (!hasMatchingAvailableSlot) return false;
      }
      return true;
    });
  }, [filters]);

  const selectedVenue =
    FEATURED_VENUES.find((venue) => venue.id === selectedVenueId) ||
    FEATURED_VENUES[0];

  const selectedDateLabel = useMemo(
    () => formatVietnameseDate(filters.date),
    [filters.date],
  );

  const handleSearchSubmit = () => {
    const target = document.getElementById("kham-pha");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectCategory = (category: VenueCategoryId) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const handleResetFilters = () => {
    setFilters({
      category: "all",
      district: DISTRICT_OPTIONS[0],
      date: DEFAULT_DATE,
      timeRange: TIME_RANGE_OPTIONS[0],
    });
  };

  const handleSelectVenue = (venueId: string, preferredSlot?: string) => {
    const venue =
      FEATURED_VENUES.find((item) => item.id === venueId) || FEATURED_VENUES[0];
    setSelectedVenueId(venue.id);

    const matchedSlot = preferredSlot
      ? venue.slots.find((s) => s.start === preferredSlot && s.available)
      : venue.slots.find((s) => s.available);

    setSelectedSlotStart(matchedSlot?.start ?? venue.slots[0].start);
    setIsHeld(false);
  };

  const handleBookFromCard = (venueId: string, slotStart?: string) => {
    handleSelectVenue(venueId, slotStart);
    const target = document.getElementById("dat-thu");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectSlot = (slotStart: string) => {
    setSelectedSlotStart(slotStart);
    setIsHeld(false);
  };

  return (
    <div className="sports-booking-landing">
      <BookingHeader />
      <main>
        <HeroSection
          filters={filters}
          onFiltersChange={setFilters}
          onSearchSubmit={handleSearchSubmit}
        />
        <VenueShowcaseSection
          venues={filteredVenues}
          activeCategory={filters.category}
          activeDistrict={filters.district}
          activeTimeRange={filters.timeRange}
          onSelectCategory={handleSelectCategory}
          onResetFilters={handleResetFilters}
          onBookSlot={handleBookFromCard}
        />
        <InteractiveDemoSection
          venues={FEATURED_VENUES}
          selectedVenue={selectedVenue}
          selectedSlotStart={selectedSlotStart}
          selectedDateLabel={selectedDateLabel}
          isHeld={isHeld}
          onSelectVenue={(id) => handleSelectVenue(id)}
          onSelectSlot={handleSelectSlot}
          onHoldSlot={() => setIsHeld(true)}
        />
        <ComparisonSplitSection />
        <TwoSidesSection />
        <BottomCtaSection />
      </main>
      <BookingFooter />
    </div>
  );
}
