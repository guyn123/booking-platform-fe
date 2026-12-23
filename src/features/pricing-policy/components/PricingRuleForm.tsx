'use client';

import { useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import {
  ResourceResponse,
  ResourceTypeResponse,
} from '@/features/resource/types';
import {
  CreatePricingRulePayload,
  PricingRuleResponse,
  PricingScopeType,
} from '../types';
import {
  ALL_WEEK_DAYS,
  DAY_CHIP_OPTIONS,
  formatVnd,
  toShortTime,
  WEEKDAY_DAYS,
  WEEKEND_DAYS,
} from '../utils/pricingHelpers';

interface PricingRuleFormProps {
  mode: 'create' | 'edit';
  resourceTypes: ResourceTypeResponse[];
  resources: ResourceResponse[];
  initialRule?: PricingRuleResponse;
  onSubmitPayload: (payload: CreatePricingRulePayload) => Promise<void>;
  onCancel: () => void;
}

function inferScope(rule?: PricingRuleResponse): PricingScopeType {
  if (rule?.resourceId) return 'RESOURCE';
  if (rule?.resourceTypeId) return 'RESOURCE_TYPE';
  return 'VENUE';
}

export function PricingRuleForm({
  mode,
  resourceTypes,
  resources,
  initialRule,
  onSubmitPayload,
  onCancel,
}: PricingRuleFormProps) {
  const [scope, setScope] = useState<PricingScopeType>(() =>
    inferScope(initialRule),
  );
  const [resourceTypeId, setResourceTypeId] = useState<string>(
    () => initialRule?.resourceTypeId ?? resourceTypes[0]?.id ?? '',
  );
  const [resourceId, setResourceId] = useState<string>(
    () => initialRule?.resourceId ?? resources[0]?.id ?? '',
  );
  const [name, setName] = useState<string>(() => initialRule?.name ?? '');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    () => initialRule?.daysOfWeek ?? ALL_WEEK_DAYS,
  );
  const [startTime, setStartTime] = useState<string>(() =>
    toShortTime(initialRule?.startTime ?? '06:00'),
  );
  const [endTime, setEndTime] = useState<string>(() =>
    toShortTime(initialRule?.endTime ?? '17:00'),
  );
  const [pricePerHour, setPricePerHour] = useState<string>(() =>
    initialRule ? String(initialRule.pricePerHour) : '100000',
  );
  const [priority, setPriority] = useState<string>(() =>
    initialRule ? String(initialRule.priority) : '0',
  );
  const [validFrom, setValidFrom] = useState<string>(
    () => initialRule?.validFrom ?? '',
  );
  const [validTo, setValidTo] = useState<string>(
    () => initialRule?.validTo ?? '',
  );
  const [active, setActive] = useState<boolean>(
    () => initialRule?.active ?? true,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleDay = (day: number) => {
    setDaysOfWeek(prev => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter(d => d !== day) : prev;
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Vui lòng nhập tên quy tắc giá (ví dụ: Giờ vàng buổi tối).');
      return;
    }
    if (scope === 'RESOURCE_TYPE' && !resourceTypeId) {
      setFormError('Vui lòng chọn loại tài nguyên áp dụng.');
      return;
    }
    if (scope === 'RESOURCE' && !resourceId) {
      setFormError('Vui lòng chọn sân hoặc phòng cụ thể.');
      return;
    }
    if (daysOfWeek.length === 0) {
      setFormError('Vui lòng chọn ít nhất một ngày trong tuần.');
      return;
    }
    if (startTime >= endTime) {
      setFormError('Giờ bắt đầu phải sớm hơn giờ kết thúc.');
      return;
    }
    const parsedPrice = Number(pricePerHour);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFormError('Đơn giá mỗi giờ phải lớn hơn hoặc bằng 0.');
      return;
    }
    if (validFrom && validTo && validFrom > validTo) {
      setFormError('Ngày bắt đầu hiệu lực không được sau ngày kết thúc.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitPayload({
        resourceTypeId: scope === 'RESOURCE_TYPE' ? resourceTypeId : null,
        resourceId: scope === 'RESOURCE' ? resourceId : null,
        name: trimmedName,
        daysOfWeek,
        startTime,
        endTime,
        pricePerHour: Math.round(parsedPrice),
        priority: Number(priority) || 0,
        validFrom: validFrom || null,
        validTo: validTo || null,
        active,
      });
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Không thể lưu quy tắc giá lúc này.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const parsedPricePreview = Number(pricePerHour);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#329DD2]/40 shadow-sm p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h4 className="text-[16px] font-extrabold text-[#0F172A]">
            {mode === 'create'
              ? 'Thêm quy tắc giá khung giờ'
              : `Chỉnh sửa quy tắc: ${initialRule?.name}`}
          </h4>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Độ ưu tiên áp dụng: Sân/Phòng cụ thể &gt; Loại tài nguyên &gt; Toàn cơ sở, sau đó theo Priority cao hơn.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-3 py-1.5 text-[13px] font-semibold text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
        >
          Đóng
        </button>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          {formError}
        </div>
      )}

      {/* Scope Selection */}
      <div>
        <span className="block text-[13px] font-semibold text-[#0F172A] mb-2">
          Phạm vi áp dụng
        </span>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'VENUE', label: 'Mặc định toàn cơ sở' },
              { id: 'RESOURCE_TYPE', label: 'Theo loại sân / phòng' },
              { id: 'RESOURCE', label: 'Theo sân / phòng cụ thể' },
            ] as const
          ).map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setScope(opt.id)}
              className={`rounded-xl border px-3.5 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                scope === opt.id
                  ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {scope === 'RESOURCE_TYPE' && (
          <div>
            <label
              htmlFor="rule-resource-type"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Loại tài nguyên <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="rule-resource-type"
              value={resourceTypeId}
              onChange={e => setResourceTypeId(e.target.value)}
              className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15 cursor-pointer"
            >
              <option value="">— Chọn loại tài nguyên —</option>
              {resourceTypes.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {scope === 'RESOURCE' && (
          <div>
            <label
              htmlFor="rule-resource"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Sân / Phòng cụ thể <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="rule-resource"
              value={resourceId}
              onChange={e => setResourceId(e.target.value)}
              className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15 cursor-pointer"
            >
              <option value="">— Chọn sân hoặc phòng —</option>
              {resources.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name}
                  {r.resourceTypeName ? ` (${r.resourceTypeName})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={scope === 'VENUE' ? 'md:col-span-2' : ''}>
          <label
            htmlFor="rule-name"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Tên quy tắc giá <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="rule-name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ví dụ: Giờ vàng buổi tối, Giá sáng ngày thường"
            className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
          />
        </div>
      </div>

      {/* Days of week */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[13px] font-semibold text-[#0F172A]">
            Ngày áp dụng trong tuần
          </span>
          <div className="flex items-center gap-1.5 text-[12px]">
            <button
              type="button"
              onClick={() => setDaysOfWeek(ALL_WEEK_DAYS)}
              className="rounded-lg bg-[#F1F5F9] hover:bg-[#EAF6FC] px-2.5 py-1 font-semibold text-[#475569] hover:text-[#1E7EB0] cursor-pointer"
            >
              Cả tuần
            </button>
            <button
              type="button"
              onClick={() => setDaysOfWeek(WEEKDAY_DAYS)}
              className="rounded-lg bg-[#F1F5F9] hover:bg-[#EAF6FC] px-2.5 py-1 font-semibold text-[#475569] hover:text-[#1E7EB0] cursor-pointer"
            >
              T2 – T6
            </button>
            <button
              type="button"
              onClick={() => setDaysOfWeek(WEEKEND_DAYS)}
              className="rounded-lg bg-[#F1F5F9] hover:bg-[#EAF6FC] px-2.5 py-1 font-semibold text-[#475569] hover:text-[#1E7EB0] cursor-pointer"
            >
              Cuối tuần
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {DAY_CHIP_OPTIONS.map(option => {
            const selected = daysOfWeek.includes(option.day);
            return (
              <button
                key={option.day}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleDay(option.day)}
                className={`h-[38px] min-w-[46px] rounded-xl border px-3 text-[13px] font-bold transition-all cursor-pointer ${
                  selected
                    ? 'border-[#329DD2] bg-[#329DD2] text-white shadow-xs'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#329DD2]/60'
                }`}
              >
                {option.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time, Price, Priority */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor="rule-start-time"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Từ giờ
          </label>
          <input
            id="rule-start-time"
            type="time"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>

        <div>
          <label
            htmlFor="rule-end-time"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Đến giờ
          </label>
          <input
            id="rule-end-time"
            type="time"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>

        <div>
          <label
            htmlFor="rule-price"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Đơn giá / giờ (VNĐ)
          </label>
          <input
            id="rule-price"
            type="number"
            min={0}
            step={5000}
            value={pricePerHour}
            onChange={e => setPricePerHour(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] font-bold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
          {!Number.isNaN(parsedPricePreview) && parsedPricePreview >= 0 && (
            <span className="mt-1 block text-[11.5px] font-semibold text-[#1E7EB0]">
              {formatVnd(parsedPricePreview)} / giờ
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="rule-priority"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Độ ưu tiên (Priority)
          </label>
          <input
            id="rule-priority"
            type="number"
            value={priority}
            onChange={e => setPriority(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>
      </div>

      {/* Effective Dates (Optional) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="rule-valid-from"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Hiệu lực từ ngày (tùy chọn)
          </label>
          <input
            id="rule-valid-from"
            type="date"
            value={validFrom}
            onChange={e => setValidFrom(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>
        <div>
          <label
            htmlFor="rule-valid-to"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Hiệu lực đến ngày (tùy chọn)
          </label>
          <input
            id="rule-valid-to"
            type="date"
            value={validTo}
            onChange={e => setValidTo(e.target.value)}
            className="w-full h-[42px] rounded-xl px-3 border border-[#CBD5E1] bg-white text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={active}
            onChange={e => setActive(e.target.checked)}
            className="h-4 w-4 rounded accent-[#329DD2] cursor-pointer"
          />
          <span className="text-[13.5px] font-semibold text-[#0F172A]">
            Kích hoạt quy tắc giá này
          </span>
        </label>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-[42px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting
              ? 'Đang lưu...'
              : mode === 'create'
                ? 'Thêm quy tắc giá'
                : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </form>
  );
}
