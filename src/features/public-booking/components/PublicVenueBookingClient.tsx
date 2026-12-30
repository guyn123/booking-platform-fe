'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ApiError } from '@/api/Fetcher';
import {
  formatVnd,
  toShortTime,
} from '@/features/pricing-policy/utils/pricingHelpers';
import { resolvePublicImageUrl } from '@/features/venue-images/utils/imageUrl';
import {
  publicBookingClientApi,
  publicVenueClientApi,
} from '../api/publicVenueClientApi';
import {
  BookingHoldResponse,
  PublicVenueDetailResponse,
  VenueAvailabilityResponse,
} from '../types';
import {
  buildUpcomingDateOptions,
  formatPriceRange,
  toggleConsecutiveSlotSelection,
} from '../utils/publicBookingHelpers';
import { AvailabilitySlotGrid } from './AvailabilitySlotGrid';
import { BookingSummaryCard } from './BookingSummaryCard';
import { HoldCheckoutModal } from './HoldCheckoutModal';

interface PublicVenueBookingClientProps {
  venue: PublicVenueDetailResponse;
  initialDate: string;
  initialAvailability: VenueAvailabilityResponse | null;
  initialAvailabilityError?: string | null;
}

export function PublicVenueBookingClient({
  venue,
  initialDate,
  initialAvailability,
  initialAvailabilityError = null,
}: PublicVenueBookingClientProps) {
  const [selectedDate, setSelectedDate] = useState<string>(initialDate);
  const [selectedTypeId, setSelectedTypeId] = useState<string>('ALL');
  const [selectedResourceId, setSelectedResourceId] = useState<string>(
    () =>
      initialAvailability?.resources[0]?.resourceId ??
      venue.resources[0]?.id ??
      '',
  );
  const [availability, setAvailability] =
    useState<VenueAvailabilityResponse | null>(initialAvailability);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    initialAvailabilityError,
  );
  const [selectedSlotIndices, setSelectedSlotIndices] = useState<number[]>([]);
  const [activeHold, setActiveHold] = useState<BookingHoldResponse | null>(
    null,
  );
  const [isCreatingHold, setIsCreatingHold] = useState(false);
  const [holdError, setHoldError] = useState<string | null>(null);
  const [holdRequiresLogin, setHoldRequiresLogin] = useState(false);

  const requestSeqRef = useRef(0);

  const dateOptions = useMemo(
    () => buildUpcomingDateOptions(initialDate, 14),
    [initialDate],
  );

  const loadAvailability = useCallback(
    async (dateToLoad: string, preserveHoldError = false) => {
      requestSeqRef.current += 1;
      const currentSeq = requestSeqRef.current;

      setSelectedDate(dateToLoad);
      setSelectedSlotIndices([]);
      if (!preserveHoldError) {
        setHoldError(null);
        setHoldRequiresLogin(false);
      }
      setIsLoadingAvailability(true);
      setAvailabilityError(null);

      try {
        const nextAvailability = await publicVenueClientApi.getAvailability(
          venue.slug,
          { date: dateToLoad },
        );
        if (currentSeq !== requestSeqRef.current) return;
        setAvailability(nextAvailability);
      } catch (error) {
        if (currentSeq !== requestSeqRef.current) return;
        setAvailabilityError(
          error instanceof ApiError
            ? error.message
            : 'Không thể tải lịch trống cho ngày đã chọn.',
        );
      } finally {
        if (currentSeq === requestSeqRef.current) {
          setIsLoadingAvailability(false);
        }
      }
    },
    [venue.slug],
  );

  const filteredVenueResources = useMemo(() => {
    if (selectedTypeId === 'ALL') {
      return venue.resources;
    }
    return venue.resources.filter(r => r.resourceTypeId === selectedTypeId);
  }, [selectedTypeId, venue.resources]);

  const activeResourceId = useMemo(() => {
    if (filteredVenueResources.some(r => r.id === selectedResourceId)) {
      return selectedResourceId;
    }
    return filteredVenueResources[0]?.id ?? '';
  }, [filteredVenueResources, selectedResourceId]);

  const activeResourceAvailability = useMemo(() => {
    if (!availability || !activeResourceId) return null;
    return (
      availability.resources.find(r => r.resourceId === activeResourceId) ??
      null
    );
  }, [activeResourceId, availability]);

  const handleSelectType = (typeId: string) => {
    setSelectedTypeId(typeId);
    setSelectedSlotIndices([]);
    const nextList =
      typeId === 'ALL'
        ? venue.resources
        : venue.resources.filter(r => r.resourceTypeId === typeId);
    if (nextList[0]) {
      setSelectedResourceId(nextList[0].id);
    }
  };

  const handleSelectResource = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    setSelectedSlotIndices([]);
    setHoldError(null);
    setHoldRequiresLogin(false);
  };

  const handleToggleSlot = (slotIndex: number) => {
    if (!activeResourceAvailability) return;
    setHoldError(null);
    setHoldRequiresLogin(false);
    setSelectedSlotIndices(prev =>
      toggleConsecutiveSlotSelection(
        activeResourceAvailability.slots,
        prev,
        slotIndex,
      ),
    );
  };

  const handleRequestHold = async (startTime: string, endTime: string) => {
    if (!activeResourceAvailability) return;
    setIsCreatingHold(true);
    setHoldError(null);
    setHoldRequiresLogin(false);

    try {
      const hold = await publicBookingClientApi.createHold({
        resourceId: activeResourceAvailability.resourceId,
        date: selectedDate,
        startTime,
        endTime,
      });
      setActiveHold(hold);
      setSelectedSlotIndices([]);
      loadAvailability(selectedDate);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'SLOT_ALREADY_TAKEN') {
          setHoldError(
            'Khung giờ này vừa có người khác giữ chỗ. Lịch trống đã được làm mới, vui lòng chọn khung khác.',
          );
          loadAvailability(selectedDate, true);
        } else if (error.status === 401 || error.code === 'UNAUTHORIZED') {
          setHoldError(error.message);
          setHoldRequiresLogin(true);
        } else {
          setHoldError(error.message);
        }
      } else {
        setHoldError('Không thể giữ chỗ lúc này. Vui lòng thử lại.');
      }
    } finally {
      setIsCreatingHold(false);
    }
  };

  // Mobile sticky bar preview values
  const sortedSelection = [...selectedSlotIndices].sort((a, b) => a - b);
  const mobileSelectedSlots = activeResourceAvailability
    ? sortedSelection
        .map(idx => activeResourceAvailability.slots[idx])
        .filter((s): s is NonNullable<typeof s> => Boolean(s))
    : [];
  const mobileTotal = mobileSelectedSlots.reduce(
    (sum, s) => sum + (s.price ?? 0),
    0,
  );

  return (
    <main className="mx-auto max-w-[1240px] px-5 sm:px-6 py-7 sm:py-9 space-y-6 pb-24 lg:pb-12">
      {/* Step 1: Date Picker Bar */}
      <section
        aria-label="Chọn ngày đặt lịch"
        className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-extrabold text-[#0F172A]">
              1. Chọn ngày chơi / học
            </h2>
            <p className="text-[12.5px] text-[#64748B]">
              Lịch trống và bảng giá tự động cập nhật theo ngày bạn chọn.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#475569]">
            <span>Chọn ngày bất kỳ:</span>
            <input
              type="date"
              aria-label="Chọn ngày cụ thể"
              min={initialDate}
              value={selectedDate}
              onChange={e => {
                if (e.target.value) {
                  loadAvailability(e.target.value);
                }
              }}
              className="h-[38px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13px] font-bold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
            />
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {dateOptions.map(opt => {
            const isSelected = opt.isoDate === selectedDate;
            return (
              <button
                key={opt.isoDate}
                type="button"
                aria-pressed={isSelected}
                onClick={() => loadAvailability(opt.isoDate)}
                className={`shrink-0 min-w-[78px] rounded-xl border px-3 py-2 text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#329DD2] bg-[#329DD2] text-white shadow-sm shadow-[#329DD2]/25'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#329DD2] hover:bg-[#EAF6FC]/60'
                }`}
              >
                <span
                  className={`block text-[11px] font-semibold ${
                    isSelected ? 'text-white/90' : 'text-[#64748B]'
                  }`}
                >
                  {opt.relativeTag ?? opt.weekdayLabel}
                </span>
                <span className="mt-0.5 block text-[13.5px] font-extrabold">
                  {opt.dayMonthLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Resource Type Filter & Resource Selector */}
      {venue.resources.length > 0 && (
        <section
          aria-label="Chọn sân hoặc phòng"
          className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-extrabold text-[#0F172A]">
              2. Chọn sân / phòng ({filteredVenueResources.length})
            </h2>

            {venue.resourceTypes.length > 1 && (
              <div
                role="tablist"
                aria-label="Lọc theo loại tài nguyên"
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedTypeId === 'ALL'}
                  onClick={() => handleSelectType('ALL')}
                  className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors cursor-pointer ${
                    selectedTypeId === 'ALL'
                      ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                  }`}
                >
                  Tất cả ({venue.resources.length})
                </button>
                {venue.resourceTypes.map(type => {
                  const isCurrent = selectedTypeId === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => handleSelectType(type.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {type.name} ({type.resourceCount})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredVenueResources.map(resource => {
              const isSelected = resource.id === activeResourceId;
              const availResource = availability?.resources.find(
                r => r.resourceId === resource.id,
              );
              const freeSlotsCount = availResource
                ? availResource.slots.filter(s => s.bookable).length
                : null;

              const courtThumb = resource.images?.[0];

              return (
                <button
                  key={resource.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectResource(resource.id)}
                  className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#329DD2] bg-[#EAF6FC]/75 shadow-xs'
                      : 'border-[#E2E8F0] bg-white hover:border-[#329DD2]/60 hover:bg-[#F8FAFC]'
                  }`}
                >
                  {courtThumb && (
                    <div className="relative aspect-[16/9] w-full mb-2.5 overflow-hidden rounded-lg bg-[#E2E8F0]">
                      <Image
                        src={resolvePublicImageUrl(courtThumb.url)}
                        alt={courtThumb.altText || resource.name}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[14.5px] text-[#0F172A] truncate">
                      {resource.name}
                    </span>
                    {freeSlotsCount !== null && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          freeSlotsCount > 0
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {freeSlotsCount > 0 ? `${freeSlotsCount} trống` : 'Hết'}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] text-[#475569]">
                    {resource.resourceTypeName} · {resource.slotMinutes}p/khung
                  </p>
                  <p className="mt-1.5 text-[12.5px] font-bold text-[#1E7EB0]">
                    {formatPriceRange(
                      resource.minPricePerHour,
                      resource.maxPricePerHour,
                    )}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {availabilityError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-[13.5px] font-semibold text-[#B91C1C]">
            {availabilityError}
          </p>
          <button
            type="button"
            onClick={() => loadAvailability(selectedDate)}
            className="h-[36px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[12.5px] font-bold text-white cursor-pointer"
          >
            Thử tải lại
          </button>
        </div>
      )}

      {/* Step 3: Interactive Slot Grid + Sticky Price Summary */}
      <section
        aria-label="Lưới khung giờ và tóm tắt giá"
        className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start"
      >
        <AvailabilitySlotGrid
          resource={activeResourceAvailability}
          isOpenDay={availability?.open ?? false}
          openTime={availability?.openTime ?? null}
          closeTime={availability?.closeTime ?? null}
          isLoading={isLoadingAvailability}
          selectedIndices={selectedSlotIndices}
          onToggleSlot={handleToggleSlot}
        />

        <BookingSummaryCard
          slug={venue.slug}
          date={selectedDate}
          resource={activeResourceAvailability}
          selectedIndices={selectedSlotIndices}
          isCreatingHold={isCreatingHold}
          holdError={holdError}
          holdRequiresLogin={holdRequiresLogin}
          onRequestHold={handleRequestHold}
          onClearSelection={() => {
            setSelectedSlotIndices([]);
            setHoldError(null);
            setHoldRequiresLogin(false);
          }}
        />
      </section>

      {activeHold && (
        <HoldCheckoutModal
          hold={activeHold}
          maxCapacity={activeResourceAvailability?.capacity ?? null}
          onReleasedOrExpired={() => {
            setActiveHold(null);
            loadAvailability(selectedDate);
          }}
          onConfirmedClose={() => {
            setActiveHold(null);
            loadAvailability(selectedDate);
          }}
        />
      )}

      {/* Mobile Sticky Summary Bar */}
      {mobileSelectedSlots.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg">
          <div className="mx-auto max-w-[640px] flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-[#475569]">
                {toShortTime(mobileSelectedSlots[0].startTime)} –{' '}
                {toShortTime(
                  mobileSelectedSlots[mobileSelectedSlots.length - 1].endTime,
                )}{' '}
                ({mobileSelectedSlots.length} khung)
              </p>
              <p className="text-[17px] font-extrabold text-[#0F172A]">
                {formatVnd(mobileTotal)}
              </p>
            </div>
            <a
              href="#tom-tat-dat-cho"
              className="inline-flex h-[42px] items-center justify-center rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-5 text-[13.5px] font-bold text-white shadow-xs"
            >
              Xem tạm tính
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
