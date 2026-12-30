"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PublicSearchFiltersResponse,
  PublicVenueCardResponse,
} from "@/features/discovery/types";
import {
  buildDiscoveryHref,
  TIME_WINDOW_PRESETS,
} from "@/features/discovery/utils/discoveryHelpers";
import BookingFooter from "./BookingFooter";
import BookingHeader from "./BookingHeader";
import BottomCtaSection from "./BottomCtaSection";
import ComparisonSplitSection from "./ComparisonSplitSection";
import HeroSection, {
  HeroSearchFilters,
  HeroSearchOption,
} from "./HeroSection";
import InteractiveDemoSection from "./InteractiveDemoSection";
import TwoSidesSection from "./TwoSidesSection";
import VenueShowcaseSection, {
  ShowcaseCategoryTab,
} from "./VenueShowcaseSection";
import { DISTRICT_OPTIONS, FEATURED_VENUES } from "./landing-data";

interface LandingPageExperienceProps {
  initialDate: string;
  initialRealVenues: PublicVenueCardResponse[] | null;
  initialFiltersMeta: PublicSearchFiltersResponse | null;
}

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

function parseLocationKey(locationKey: string): {
  city: string;
  district: string;
} {
  if (!locationKey) return { city: "", district: "" };
  if (locationKey.startsWith("city:")) {
    return { city: locationKey.slice(5), district: "" };
  }
  if (locationKey.startsWith("district:")) {
    const rest = locationKey.slice(9);
    const sepIndex = rest.indexOf("|");
    if (sepIndex >= 0) {
      return {
        city: rest.slice(0, sepIndex),
        district: rest.slice(sepIndex + 1),
      };
    }
    return { city: "", district: rest };
  }
  return { city: "", district: locationKey };
}

export default function LandingPageExperience({
  initialDate,
  initialRealVenues,
  initialFiltersMeta,
}: LandingPageExperienceProps) {
  const router = useRouter();
  const hasRealVenues =
    Array.isArray(initialRealVenues) && initialRealVenues.length > 0;

  const [filters, setFilters] = useState<HeroSearchFilters>({
    resourceTypeCode: "",
    locationKey: "",
    date: initialDate,
    timePreset: "all",
  });
  const [showcaseTypeCode, setShowcaseTypeCode] = useState<string>("");

  const [selectedDemoVenueId, setSelectedDemoVenueId] = useState<string>(
    FEATURED_VENUES[0].id,
  );
  const [selectedSlotStart, setSelectedSlotStart] = useState<string>("16:30");
  const [isHeld, setIsHeld] = useState<boolean>(false);

  const typeOptions = useMemo<HeroSearchOption[]>(() => {
    const base: HeroSearchOption[] = [{ value: "", label: "Tất cả loại hình" }];
    if (
      initialFiltersMeta?.resourceTypes &&
      initialFiltersMeta.resourceTypes.length > 0
    ) {
      return [
        ...base,
        ...initialFiltersMeta.resourceTypes.map((rt) => ({
          value: rt.code,
          label: rt.name,
        })),
      ];
    }
    return [
      ...base,
      { value: "BADMINTON", label: "Cầu lông" },
      { value: "PICKLEBALL", label: "Pickleball" },
      { value: "FOOTBALL", label: "Sân bóng đá" },
      { value: "TENNIS", label: "Tennis" },
      { value: "STUDY_ROOM", label: "Phòng học nhóm" },
    ];
  }, [initialFiltersMeta]);

  const showcaseCategoryTabs = useMemo<ShowcaseCategoryTab[]>(() => {
    return typeOptions.map((opt) => ({
      code: opt.value,
      label: opt.value === "" ? "Tất cả" : opt.label,
    }));
  }, [typeOptions]);

  const locationOptions = useMemo<HeroSearchOption[]>(() => {
    const options: HeroSearchOption[] = [{ value: "", label: "Tất cả khu vực" }];
    if (initialFiltersMeta?.cities && initialFiltersMeta.cities.length > 0) {
      for (const cityObj of initialFiltersMeta.cities) {
        options.push({
          value: `city:${cityObj.city}`,
          label: `${cityObj.city} (${cityObj.venueCount})`,
        });
        for (const dist of cityObj.districts) {
          options.push({
            value: `district:${cityObj.city}|${dist}`,
            label: `${dist}, ${cityObj.city}`,
          });
        }
      }
      return options;
    }
    return DISTRICT_OPTIONS.map((d, index) => ({
      value: index === 0 ? "" : d,
      label: d,
    }));
  }, [initialFiltersMeta]);

  const filteredRealVenues = useMemo<PublicVenueCardResponse[] | null>(() => {
    if (!hasRealVenues || !initialRealVenues) return null;
    if (!showcaseTypeCode) return initialRealVenues.slice(0, 9);
    const upper = showcaseTypeCode.toUpperCase();
    return initialRealVenues
      .filter((venue) =>
        venue.resourceTypeCodes.some((c) => c.toUpperCase() === upper),
      )
      .slice(0, 9);
  }, [hasRealVenues, initialRealVenues, showcaseTypeCode]);

  const filteredFallbackVenues = useMemo(() => {
    if (!showcaseTypeCode) return FEATURED_VENUES;
    const mapCodeToFallback: Record<string, string> = {
      BADMINTON: "badminton",
      PICKLEBALL: "pickleball",
      FOOTBALL: "football",
      TENNIS: "tennis",
      STUDY_ROOM: "study",
    };
    const mapped = mapCodeToFallback[showcaseTypeCode.toUpperCase()];
    if (!mapped) return FEATURED_VENUES;
    return FEATURED_VENUES.filter((venue) => venue.category === mapped);
  }, [showcaseTypeCode]);

  const liveSummary = useMemo(() => {
    if (!hasRealVenues || !initialRealVenues) {
      return {
        hasRealData: false,
        venueCount: 0,
        availableSlotCount: 0,
        cityNames: [] as string[],
      };
    }
    const availableSlotCount = initialRealVenues.reduce(
      (sum, venue) => sum + venue.availableSlotCount,
      0,
    );
    const cityNames = (initialFiltersMeta?.cities ?? []).map((c) => c.city);
    return {
      hasRealData: true,
      venueCount: initialRealVenues.length,
      availableSlotCount,
      cityNames,
    };
  }, [hasRealVenues, initialRealVenues, initialFiltersMeta]);

  const selectedDemoVenue =
    FEATURED_VENUES.find((venue) => venue.id === selectedDemoVenueId) ||
    FEATURED_VENUES[0];

  const selectedDateLabel = useMemo(
    () => formatVietnameseDate(filters.date),
    [filters.date],
  );

  const handleHeroSearchSubmit = () => {
    const { city, district } = parseLocationKey(filters.locationKey);
    const preset = TIME_WINDOW_PRESETS.find((p) => p.id === filters.timePreset);
    const targetHref = buildDiscoveryHref({
      resourceTypeCode: filters.resourceTypeCode,
      city,
      district,
      date: filters.date,
      startTime: preset?.startTime || "",
      endTime: preset?.endTime || "",
      onlyAvailable: Boolean(preset?.startTime),
    });
    router.push(targetHref);
  };

  const seeAllHref = useMemo(() => {
    return buildDiscoveryHref({
      resourceTypeCode: showcaseTypeCode,
      date: filters.date,
    });
  }, [showcaseTypeCode, filters.date]);

  const handleSelectDemoVenue = (venueId: string, preferredSlot?: string) => {
    const venue =
      FEATURED_VENUES.find((item) => item.id === venueId) || FEATURED_VENUES[0];
    setSelectedDemoVenueId(venue.id);

    const matchedSlot = preferredSlot
      ? venue.slots.find((s) => s.start === preferredSlot && s.available)
      : venue.slots.find((s) => s.available);

    setSelectedSlotStart(matchedSlot?.start ?? venue.slots[0].start);
    setIsHeld(false);
  };

  const handleBookDemoFromCard = (venueId: string, slotStart?: string) => {
    handleSelectDemoVenue(venueId, slotStart);
    const target = document.getElementById("dat-thu");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="sports-booking-landing">
      <BookingHeader />
      <main>
        <HeroSection
          filters={filters}
          typeOptions={typeOptions}
          locationOptions={locationOptions}
          liveSummary={liveSummary}
          onFiltersChange={setFilters}
          onSearchSubmit={handleHeroSearchSubmit}
        />
        <VenueShowcaseSection
          realVenues={filteredRealVenues}
          fallbackVenues={filteredFallbackVenues}
          selectedDate={filters.date}
          categoryTabs={showcaseCategoryTabs}
          activeTypeCode={showcaseTypeCode}
          onSelectTypeCode={setShowcaseTypeCode}
          onResetFilters={() => setShowcaseTypeCode("")}
          onBookDemoSlot={handleBookDemoFromCard}
          seeAllHref={seeAllHref}
        />
        <InteractiveDemoSection
          venues={FEATURED_VENUES}
          selectedVenue={selectedDemoVenue}
          selectedSlotStart={selectedSlotStart}
          selectedDateLabel={selectedDateLabel}
          isHeld={isHeld}
          onSelectVenue={(id) => handleSelectDemoVenue(id)}
          onSelectSlot={(slotStart) => {
            setSelectedSlotStart(slotStart);
            setIsHeld(false);
          }}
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
