'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import BookingFooter from '@/app/(public)/components/BookingFooter';
import { PublicVenueHeader } from '@/features/public-booking/components/PublicVenueHeader';
import { discoveryClientApi } from '../api/discoveryClientApi';
import {
  DiscoverySearchParams,
  DiscoverySortOption,
  PublicSearchFiltersResponse,
  PublicVenueSearchResponse,
} from '../types';
import {
  buildDiscoveryHref,
  countActiveFilters,
  createDefaultDiscoveryParams,
  DISCOVERY_SORT_OPTIONS,
} from '../utils/discoveryHelpers';
import { PublicVenueCard } from './PublicVenueCard';
import { SearchFiltersPanel } from './SearchFiltersPanel';

interface DiscoverySearchClientProps {
  initialParams: DiscoverySearchParams;
  initialFilters: PublicSearchFiltersResponse | null;
  initialResults: PublicVenueSearchResponse | null;
  initialError: string | null;
}

function formatViDateLabel(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function DiscoverySearchClient({
  initialParams,
  initialFilters,
  initialResults,
  initialError,
}: DiscoverySearchClientProps) {
  const router = useRouter();
  const [params, setParams] = useState<DiscoverySearchParams>(initialParams);
  const [keywordInput, setKeywordInput] = useState<string>(initialParams.q);
  const [filtersMeta, setFiltersMeta] =
    useState<PublicSearchFiltersResponse | null>(initialFilters);
  const [results, setResults] = useState<PublicVenueSearchResponse | null>(
    initialResults,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const requestSeqRef = useRef<number>(0);
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (filtersMeta) return;
    let active = true;
    discoveryClientApi
      .getSearchFilters()
      .then((data) => {
        if (active && data) {
          setFiltersMeta(data);
        }
      })
      .catch(() => {
        // Keep graceful fallback UI if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, [filtersMeta]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    mobileCloseBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileFiltersOpen]);

  const executeSearch = useCallback(
    async (nextParams: DiscoverySearchParams, syncUrl = true) => {
      if (
        nextParams.startTime &&
        nextParams.endTime &&
        nextParams.startTime >= nextParams.endTime
      ) {
        setErrorMessage('Giờ bắt đầu phải nhỏ hơn giờ kết thúc.');
        return;
      }

      const seq = ++requestSeqRef.current;
      setIsLoading(true);
      setErrorMessage(null);

      if (syncUrl) {
        router.replace(buildDiscoveryHref(nextParams), { scroll: false });
      }

      try {
        const data = await discoveryClientApi.searchVenues(nextParams);
        if (seq !== requestSeqRef.current) return;
        setResults(data);
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách cơ sở lúc này. Vui lòng thử lại.';
        setErrorMessage(msg);
      } finally {
        if (seq === requestSeqRef.current) {
          setIsLoading(false);
        }
      }
    },
    [router],
  );

  const applyPatch = useCallback(
    (patch: Partial<DiscoverySearchParams>) => {
      setParams((prev) => {
        const next: DiscoverySearchParams = { ...prev, ...patch };
        void executeSearch(next);
        return next;
      });
    },
    [executeSearch],
  );

  const handleSetDynamicFilter = useCallback(
    (key: string, value: string) => {
      setParams((prev) => {
        const nextDynamic = { ...prev.dynamicFilters };
        if (value.trim()) {
          nextDynamic[key] = value.trim();
        } else {
          delete nextDynamic[key];
        }
        const next: DiscoverySearchParams = {
          ...prev,
          dynamicFilters: nextDynamic,
          page: 0,
        };
        void executeSearch(next);
        return next;
      });
    },
    [executeSearch],
  );

  const handleResetAll = useCallback(() => {
    const fresh = createDefaultDiscoveryParams();
    setKeywordInput('');
    setParams(fresh);
    void executeSearch(fresh);
  }, [executeSearch]);

  const handleTopSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyPatch({ q: keywordInput.trim(), page: 0 });
  };

  const activeFilterCount = countActiveFilters(params);
  const items = results?.items ?? [];
  const totalItems = results?.totalItems ?? 0;
  const totalPages = results?.totalPages ?? 0;
  const currentPage = results?.page ?? params.page;
  const selectedResourceType = filtersMeta?.resourceTypes.find(
    (rt) => rt.code.toUpperCase() === params.resourceTypeCode.toUpperCase(),
  );

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> =
    [];
  if (params.q) {
    activeChips.push({
      id: 'q',
      label: `Từ khóa: "${params.q}"`,
      onRemove: () => {
        setKeywordInput('');
        applyPatch({ q: '', page: 0 });
      },
    });
  }
  if (params.category) {
    activeChips.push({
      id: 'category',
      label: params.category === 'THE_THAO' ? 'Thể thao' : 'Học tập',
      onRemove: () => applyPatch({ category: '', page: 0 }),
    });
  }
  if (params.resourceTypeCode) {
    activeChips.push({
      id: 'resourceTypeCode',
      label: selectedResourceType?.name || params.resourceTypeCode,
      onRemove: () =>
        applyPatch({ resourceTypeCode: '', dynamicFilters: {}, page: 0 }),
    });
  }
  if (params.city) {
    activeChips.push({
      id: 'city',
      label: params.city,
      onRemove: () => applyPatch({ city: '', district: '', page: 0 }),
    });
  }
  if (params.district) {
    activeChips.push({
      id: 'district',
      label: params.district,
      onRemove: () => applyPatch({ district: '', page: 0 }),
    });
  }
  if (params.startTime || params.endTime) {
    activeChips.push({
      id: 'time',
      label: `Khung giờ: ${params.startTime || '00:00'} – ${params.endTime || '23:59'}`,
      onRemove: () => applyPatch({ startTime: '', endTime: '', page: 0 }),
    });
  }
  if (params.onlyAvailable) {
    activeChips.push({
      id: 'onlyAvailable',
      label: 'Chỉ còn giờ trống',
      onRemove: () => applyPatch({ onlyAvailable: false, page: 0 }),
    });
  }
  for (const [key, val] of Object.entries(params.dynamicFilters)) {
    const fieldDef = selectedResourceType?.filters.find((f) => f.key === key);
    const labelPrefix = fieldDef?.label || key;
    const displayVal =
      val === 'true' ? 'Có' : val === 'false' ? 'Không' : val;
    activeChips.push({
      id: `f_${key}`,
      label: `${labelPrefix}: ${displayVal}`,
      onRemove: () => handleSetDynamicFilter(key, ''),
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicVenueHeader />

      {/* Commercial Top Search Banner */}
      <section className="bg-gradient-to-br from-[#1E7EB0] via-[#329DD2] to-[#2388BD] text-white">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6 py-8 sm:py-10">
          <div className="max-w-[740px]">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[12px] font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EB2F33] ring-2 ring-white/70" />
              Tìm kiếm đa cơ sở · Giờ trống cập nhật trực tiếp
            </span>
            <h1 className="mt-3 text-[28px] sm:text-[36px] font-extrabold leading-tight tracking-[-0.025em]">
              Tìm sân thể thao &amp; phòng học nhóm gần bạn
            </h1>
          </div>

          <form
            onSubmit={handleTopSearchSubmit}
            aria-label="Thanh tìm kiếm nhanh cơ sở"
            className="mt-5 rounded-2xl bg-white p-3 shadow-lg shadow-[#0F172A]/12 text-[#0F172A]"
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_0.9fr_auto] gap-2.5 items-center">
              <div className="relative">
                <label htmlFor="discovery-search-q" className="sr-only">
                  Tên cơ sở, địa chỉ hoặc loại sân
                </label>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 18 18"
                  fill="none"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="8" r="5.2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M12.2 12.2L15.8 15.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  id="discovery-search-q"
                  type="search"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="Tìm theo tên sân, đường, quận, bộ môn..."
                  className="w-full h-[46px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] pl-10 pr-3.5 text-[14px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#329DD2] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="discovery-top-city" className="sr-only">
                  Tỉnh thành phố
                </label>
                <select
                  id="discovery-top-city"
                  value={params.city}
                  onChange={(e) =>
                    applyPatch({ city: e.target.value, district: '', page: 0 })
                  }
                  className="w-full h-[46px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 text-[14px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:bg-white focus:outline-none"
                >
                  <option value="">Toàn quốc</option>
                  {(filtersMeta?.cities ?? []).map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="discovery-top-date" className="sr-only">
                  Ngày đặt
                </label>
                <input
                  id="discovery-top-date"
                  type="date"
                  value={params.date}
                  onChange={(e) =>
                    applyPatch({
                      date: e.target.value || params.date,
                      page: 0,
                    })
                  }
                  className="w-full h-[46px] rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 text-[14px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-6 text-[14px] font-bold text-white shadow-sm transition-colors cursor-pointer"
              >
                <span>Tìm chỗ trống</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1240px] px-5 sm:px-6 py-7 sm:py-9">
        <div className="grid grid-cols-1 lg:grid-cols-[296px_1fr] gap-7 items-start">
          {/* Desktop Sticky Sidebar */}
          <aside
            aria-label="Bộ lọc tìm kiếm"
            className="hidden lg:block sticky top-[84px] rounded-2xl bg-white border border-[#E2E8F0] p-5 shadow-xs"
          >
            <SearchFiltersPanel
              filtersMeta={filtersMeta}
              params={params}
              onPatchParams={applyPatch}
              onSetDynamicFilter={handleSetDynamicFilter}
              onResetAll={handleResetAll}
            />
          </aside>

          {/* Results Column */}
          <div className="min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#E2E8F0] px-4 py-3 shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex h-[38px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-bold text-[#0F172A] hover:border-[#329DD2] cursor-pointer"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M2 4H14M4.5 8H11.5M6.5 12H9.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                  <span>Bộ lọc</span>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[#EB2F33] px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <p className="text-[13.5px] font-medium text-[#475569]">
                  Tìm thấy{' '}
                  <strong className="font-extrabold text-[#0F172A]">
                    {totalItems}
                  </strong>{' '}
                  cơ sở cho ngày{' '}
                  <strong className="font-bold text-[#1E7EB0]">
                    {formatViDateLabel(results?.date || params.date)}
                  </strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="discovery-sort"
                  className="text-[12.5px] font-semibold text-[#64748B]"
                >
                  Sắp xếp:
                </label>
                <select
                  id="discovery-sort"
                  value={params.sort}
                  onChange={(e) =>
                    applyPatch({
                      sort: e.target.value as DiscoverySortOption,
                      page: 0,
                    })
                  }
                  className="h-[36px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-[13px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
                >
                  {DISCOVERY_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] border border-[#BAE0F5] px-3 py-1 text-[12px] font-bold text-[#1E7EB0] hover:bg-[#D7EFFA] cursor-pointer transition-colors"
                  >
                    <span>{chip.label}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="text-[12px] font-bold text-[#64748B] hover:text-[#EB2F33] px-1.5 py-1 cursor-pointer"
                >
                  Xóa tất cả
                </button>
              </div>
            )}

            {/* Error State */}
            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <p className="text-[14px] font-semibold text-[#991B1B]">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => void executeSearch(params, false)}
                  className="rounded-xl bg-[#EB2F33] hover:bg-[#D12024] px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
                >
                  Thử lại
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div
                role="status"
                aria-busy="true"
                aria-label="Đang tải danh sách cơ sở"
                className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] animate-pulse"
                  >
                    <div className="aspect-[16/10] bg-[#E2E8F0]" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 w-3/4 rounded bg-[#E2E8F0]" />
                      <div className="h-4 w-1/2 rounded bg-[#F1F5F9]" />
                      <div className="flex gap-2 pt-2">
                        <div className="h-7 w-14 rounded-full bg-[#EAF6FC]" />
                        <div className="h-7 w-14 rounded-full bg-[#EAF6FC]" />
                        <div className="h-7 w-14 rounded-full bg-[#EAF6FC]" />
                      </div>
                      <div className="h-10 w-full rounded-xl bg-[#F1F5F9] mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !errorMessage && items.length === 0 && (
              <div
                role="status"
                className="mt-5 rounded-2xl bg-white border border-[#E2E8F0] p-10 text-center shadow-xs"
              >
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF6FC] text-[#1E7EB0]">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                    <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M15 15L19 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </div>
                <h2 className="mt-4 text-[18px] font-extrabold text-[#0F172A]">
                  Chưa tìm thấy cơ sở phù hợp
                </h2>
                <p className="mt-1.5 text-[14px] text-[#475569] max-w-[440px] mx-auto">
                  Thử bỏ bớt điều kiện thuộc tính, mở rộng khung giờ hoặc đổi sang ngày khác để xem thêm cơ sở đang hoạt động.
                </p>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="mt-5 inline-flex h-[42px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white cursor-pointer transition-colors"
                  >
                    Xóa toàn bộ bộ lọc
                  </button>
                )}
              </div>
            )}

            {/* Results Grid */}
            {!isLoading && items.length > 0 && (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                {items.map((venue) => (
                  <PublicVenueCard
                    key={venue.id}
                    venue={venue}
                    selectedDate={results?.date || params.date}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <nav
                aria-label="Phân trang kết quả tìm kiếm"
                className="mt-8 flex items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={currentPage <= 0}
                  onClick={() => applyPatch({ page: currentPage - 1 })}
                  className="inline-flex h-[38px] items-center rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-bold text-[#0F172A] hover:border-[#329DD2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  Trang trước
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-current={idx === currentPage ? 'page' : undefined}
                    onClick={() => applyPatch({ page: idx })}
                    className={clsx(
                      'inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[13px] font-bold transition-colors cursor-pointer border',
                      idx === currentPage
                        ? 'bg-[#329DD2] border-[#329DD2] text-white'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2]',
                    )}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => applyPatch({ page: currentPage + 1 })}
                  className="inline-flex h-[38px] items-center rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-[13px] font-bold text-[#0F172A] hover:border-[#329DD2] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  Trang sau
                </button>
              </nav>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc tìm kiếm cơ sở"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 ml-auto flex h-full w-full max-w-[360px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <span className="text-[15px] font-extrabold text-[#0F172A]">
                Lọc cơ sở
              </span>
              <button
                ref={mobileCloseBtnRef}
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Đóng bộ lọc"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <SearchFiltersPanel
                filtersMeta={filtersMeta}
                params={params}
                onPatchParams={applyPatch}
                onSetDynamicFilter={handleSetDynamicFilter}
                onResetAll={handleResetAll}
              />
            </div>
            <div className="border-t border-[#E2E8F0] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full h-[44px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-[14px] font-bold text-white cursor-pointer"
              >
                Xem {totalItems} kết quả
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingFooter />
    </div>
  );
}
