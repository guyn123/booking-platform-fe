'use client';

import clsx from 'clsx';
import {
  DiscoverySearchParams,
  PublicSearchFiltersResponse,
  PublicSearchResourceTypeOption,
  ResourceCategory,
} from '../types';
import {
  countActiveFilters,
  detectTimeWindowPreset,
  TIME_WINDOW_PRESETS,
} from '../utils/discoveryHelpers';

interface SearchFiltersPanelProps {
  filtersMeta: PublicSearchFiltersResponse | null;
  params: DiscoverySearchParams;
  onPatchParams: (patch: Partial<DiscoverySearchParams>) => void;
  onSetDynamicFilter: (key: string, value: string) => void;
  onResetAll: () => void;
}

export function SearchFiltersPanel({
  filtersMeta,
  params,
  onPatchParams,
  onSetDynamicFilter,
  onResetAll,
}: SearchFiltersPanelProps) {
  const cities = filtersMeta?.cities ?? [];
  const allResourceTypes = filtersMeta?.resourceTypes ?? [];

  const visibleResourceTypes = params.category
    ? allResourceTypes.filter((rt) => rt.category === params.category)
    : allResourceTypes;

  const selectedResourceType: PublicSearchResourceTypeOption | undefined =
    allResourceTypes.find(
      (rt) => rt.code.toUpperCase() === params.resourceTypeCode.toUpperCase(),
    );

  const selectedCityObj = cities.find(
    (c) => c.city.toLowerCase() === params.city.toLowerCase(),
  );
  const availableDistricts = selectedCityObj
    ? selectedCityObj.districts
    : Array.from(new Set(cities.flatMap((c) => c.districts))).sort((a, b) =>
        a.localeCompare(b, 'vi'),
      );

  const activeTimePreset = detectTimeWindowPreset(
    params.startTime,
    params.endTime,
  );
  const activeCount = countActiveFilters(params);

  const handleCategoryChange = (nextCategory: ResourceCategory | '') => {
    const nextPatch: Partial<DiscoverySearchParams> = {
      category: nextCategory,
      page: 0,
    };
    if (
      nextCategory &&
      selectedResourceType &&
      selectedResourceType.category !== nextCategory
    ) {
      nextPatch.resourceTypeCode = '';
      nextPatch.dynamicFilters = {};
    }
    onPatchParams(nextPatch);
  };

  const handleResourceTypeSelect = (code: string) => {
    const isSame = params.resourceTypeCode.toUpperCase() === code.toUpperCase();
    onPatchParams({
      resourceTypeCode: isSame ? '' : code,
      dynamicFilters: {},
      page: 0,
    });
  };

  const handleCityChange = (nextCity: string) => {
    onPatchParams({
      city: nextCity,
      district: '',
      page: 0,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-extrabold text-[#0F172A]">
          Bộ lọc tìm kiếm
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            className="text-[12.5px] font-bold text-[#EB2F33] hover:text-[#D12024] cursor-pointer"
          >
            Đặt lại ({activeCount})
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2.5 pt-4 border-t border-[#E2E8F0]">
        <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
          Danh mục
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { code: '' as const, label: 'Tất cả' },
            { code: 'THE_THAO' as const, label: 'Thể thao' },
            { code: 'HOC_TAP' as const, label: 'Học tập' },
          ].map((item) => {
            const active = params.category === item.code;
            return (
              <button
                key={item.code || 'ALL'}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategoryChange(item.code)}
                className={clsx(
                  'rounded-full px-3.5 py-1.5 text-[12.5px] font-bold border transition-colors cursor-pointer',
                  active
                    ? 'bg-[#329DD2] border-[#329DD2] text-white'
                    : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2] hover:text-[#0F172A]',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource Types */}
      {visibleResourceTypes.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-[#E2E8F0]">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
            Loại sân / phòng
          </p>
          <div className="flex flex-wrap gap-2">
            {visibleResourceTypes.map((rt) => {
              const active =
                params.resourceTypeCode.toUpperCase() === rt.code.toUpperCase();
              return (
                <button
                  key={rt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleResourceTypeSelect(rt.code)}
                  className={clsx(
                    'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold border transition-colors cursor-pointer',
                    active
                      ? 'bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0] font-bold'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2]/60 hover:text-[#0F172A]',
                  )}
                >
                  <span>{rt.name}</span>
                  {rt.venueCount > 0 && (
                    <span
                      className={clsx(
                        'rounded-full px-1.5 py-0.5 text-[10.5px] font-bold',
                        active
                          ? 'bg-[#329DD2] text-white'
                          : 'bg-[#F1F5F9] text-[#64748B]',
                      )}
                    >
                      {rt.venueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic filter_schema Controls */}
      {selectedResourceType && selectedResourceType.filters.length > 0 && (
        <div className="rounded-xl bg-[#F8FAFC] border border-[#CBE7F6] p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-extrabold text-[#1E7EB0]">
              Thuộc tính · {selectedResourceType.name}
            </p>
            <span className="text-[10.5px] font-semibold text-[#64748B]">
              Lọc chuyên sâu
            </span>
          </div>

          {selectedResourceType.filters.map((field) => {
            const currentValue = params.dynamicFilters[field.key] ?? '';
            const fieldId = `dynamic-filter-${field.key}`;

            if (field.type === 'select') {
              return (
                <div key={field.key} className="space-y-1">
                  <label
                    htmlFor={fieldId}
                    className="block text-[12px] font-semibold text-[#334155]"
                  >
                    {field.label}
                  </label>
                  <select
                    id={fieldId}
                    value={currentValue}
                    onChange={(e) =>
                      onSetDynamicFilter(field.key, e.target.value)
                    }
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
                  >
                    <option value="">Tất cả</option>
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            if (field.type === 'number_min') {
              return (
                <div key={field.key} className="space-y-1">
                  <label
                    htmlFor={fieldId}
                    className="block text-[12px] font-semibold text-[#334155]"
                  >
                    {field.label}
                  </label>
                  <input
                    id={fieldId}
                    type="number"
                    min={1}
                    max={200}
                    inputMode="numeric"
                    placeholder="VD: 6"
                    value={currentValue}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      if (!val) {
                        onSetDynamicFilter(field.key, '');
                        return;
                      }
                      const parsed = Number.parseInt(val, 10);
                      if (Number.isFinite(parsed) && parsed >= 1) {
                        onSetDynamicFilter(field.key, String(parsed));
                      }
                    }}
                    className="w-full h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
                  />
                </div>
              );
            }

            if (field.type === 'boolean') {
              const checked = currentValue === 'true';
              return (
                <label
                  key={field.key}
                  htmlFor={fieldId}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E2E8F0] px-3 py-2 cursor-pointer hover:border-[#329DD2]"
                >
                  <span className="text-[13px] font-semibold text-[#334155]">
                    {field.label}
                  </span>
                  <input
                    id={fieldId}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      onSetDynamicFilter(
                        field.key,
                        e.target.checked ? 'true' : '',
                      )
                    }
                    className="h-4 w-4 accent-[#329DD2] cursor-pointer"
                  />
                </label>
              );
            }

            return null;
          })}
        </div>
      )}

      {/* Location */}
      <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
        <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
          Khu vực
        </p>

        <div className="space-y-1">
          <label
            htmlFor="filter-city"
            className="block text-[12px] font-semibold text-[#334155]"
          >
            Tỉnh / Thành phố
          </label>
          <select
            id="filter-city"
            value={params.city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
          >
            <option value="">Tất cả tỉnh / thành phố</option>
            {cities.map((c) => (
              <option key={c.city} value={c.city}>
                {c.city} ({c.venueCount})
              </option>
            ))}
          </select>
        </div>

        {availableDistricts.length > 0 && (
          <div className="space-y-1">
            <label
              htmlFor="filter-district"
              className="block text-[12px] font-semibold text-[#334155]"
            >
              Phường / Xã / Khu vực
            </label>
            <select
              id="filter-district"
              value={params.district}
              onChange={(e) =>
                onPatchParams({ district: e.target.value, page: 0 })
              }
              className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
            >
              <option value="">Tất cả phường / xã</option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Date & Time Window */}
      <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
        <p className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
          Ngày &amp; khung giờ trống
        </p>

        <div className="space-y-1">
          <label
            htmlFor="filter-date"
            className="block text-[12px] font-semibold text-[#334155]"
          >
            Ngày dự kiến
          </label>
          <input
            id="filter-date"
            type="date"
            value={params.date}
            onChange={(e) =>
              onPatchParams({
                date: e.target.value || params.date,
                page: 0,
              })
            }
            className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-semibold text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {TIME_WINDOW_PRESETS.map((preset) => {
            const active = activeTimePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onPatchParams({
                    startTime: preset.startTime,
                    endTime: preset.endTime,
                    page: 0,
                  })
                }
                className={clsx(
                  'rounded-lg px-2.5 py-2 text-[12px] font-bold border transition-colors cursor-pointer text-center',
                  active
                    ? 'bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0]'
                    : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#329DD2]/60',
                )}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label
              htmlFor="filter-start-time"
              className="block text-[11.5px] font-semibold text-[#64748B]"
            >
              Từ giờ
            </label>
            <input
              id="filter-start-time"
              type="time"
              value={params.startTime}
              onChange={(e) =>
                onPatchParams({ startTime: e.target.value, page: 0 })
              }
              className="w-full h-[36px] rounded-lg border border-[#CBD5E1] bg-white px-2 text-[12.5px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="filter-end-time"
              className="block text-[11.5px] font-semibold text-[#64748B]"
            >
              Đến giờ
            </label>
            <input
              id="filter-end-time"
              type="time"
              value={params.endTime}
              onChange={(e) =>
                onPatchParams({ endTime: e.target.value, page: 0 })
              }
              className="w-full h-[36px] rounded-lg border border-[#CBD5E1] bg-white px-2 text-[12.5px] font-medium text-[#0F172A] focus:border-[#329DD2] focus:outline-none"
            />
          </div>
        </div>

        <label
          htmlFor="filter-only-available"
          className="flex items-center gap-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 cursor-pointer hover:border-[#329DD2]"
        >
          <input
            id="filter-only-available"
            type="checkbox"
            checked={params.onlyAvailable}
            onChange={(e) =>
              onPatchParams({ onlyAvailable: e.target.checked, page: 0 })
            }
            className="h-4 w-4 accent-[#329DD2] cursor-pointer"
          />
          <span className="text-[13px] font-semibold text-[#0F172A]">
            Chỉ hiển thị cơ sở còn giờ trống
          </span>
        </label>
      </div>
    </div>
  );
}
