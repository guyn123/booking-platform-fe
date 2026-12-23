'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import { ResourceTypeResponse } from '@/features/resource/types';
import {
  BookingPolicyResponse,
  UpsertBookingPolicyPayload,
} from '../types';

interface PolicyFormValues {
  requireLogin: boolean;
  holdMinutes: number;
  depositPercent: number;
  freeCancelHours: number;
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  minDurationMinutes: string;
  maxDurationMinutes: string;
  maxHoursPerWeek: string;
}

const policySchema: yup.ObjectSchema<PolicyFormValues> = yup.object({
  requireLogin: yup.boolean().required().default(false),
  holdMinutes: yup
    .number()
    .typeError('Vui lòng nhập số phút giữ chỗ')
    .integer('Phải là số nguyên')
    .min(1, 'Tối thiểu 1 phút')
    .max(60, 'Tối đa 60 phút')
    .required('Bắt buộc'),
  depositPercent: yup
    .number()
    .typeError('Vui lòng nhập tỷ lệ cọc')
    .integer('Phải là số nguyên')
    .min(0, 'Từ 0% đến 100%')
    .max(100, 'Từ 0% đến 100%')
    .required('Bắt buộc'),
  freeCancelHours: yup
    .number()
    .typeError('Vui lòng nhập số giờ')
    .integer('Phải là số nguyên')
    .min(0, 'Không được âm')
    .required('Bắt buộc'),
  minAdvanceMinutes: yup
    .number()
    .typeError('Vui lòng nhập số phút')
    .integer('Phải là số nguyên')
    .min(0, 'Không được âm')
    .required('Bắt buộc'),
  maxAdvanceDays: yup
    .number()
    .typeError('Vui lòng nhập số ngày')
    .integer('Phải là số nguyên')
    .min(1, 'Tối thiểu 1 ngày')
    .max(365, 'Tối đa 365 ngày')
    .required('Bắt buộc'),
  minDurationMinutes: yup
    .string()
    .trim()
    .test('valid-min', 'Phải là số nguyên lớn hơn 0', val => {
      if (!val) return true;
      const n = Number(val);
      return Number.isInteger(n) && n > 0;
    })
    .default(''),
  maxDurationMinutes: yup
    .string()
    .trim()
    .test('valid-max', 'Phải là số nguyên lớn hơn 0', val => {
      if (!val) return true;
      const n = Number(val);
      return Number.isInteger(n) && n > 0;
    })
    .test(
      'gte-min',
      'Thời lượng tối đa phải lớn hơn hoặc bằng tối thiểu',
      function validateRange(val) {
        if (!val || !this.parent.minDurationMinutes) return true;
        return Number(val) >= Number(this.parent.minDurationMinutes);
      },
    )
    .default(''),
  maxHoursPerWeek: yup
    .string()
    .trim()
    .test('valid-hours', 'Phải lớn hơn 0 và tối đa 168 giờ', val => {
      if (!val) return true;
      const n = Number(val);
      return !Number.isNaN(n) && n > 0 && n <= 168;
    })
    .default(''),
});

const toFormDefaults = (policy?: BookingPolicyResponse): PolicyFormValues => ({
  requireLogin: policy?.requireLogin ?? false,
  holdMinutes: policy?.holdMinutes ?? 10,
  depositPercent: policy?.depositPercent ?? 0,
  freeCancelHours: policy?.freeCancelHours ?? 2,
  minAdvanceMinutes: policy?.minAdvanceMinutes ?? 0,
  maxAdvanceDays: policy?.maxAdvanceDays ?? 30,
  minDurationMinutes:
    policy?.minDurationMinutes != null ? String(policy.minDurationMinutes) : '',
  maxDurationMinutes:
    policy?.maxDurationMinutes != null ? String(policy.maxDurationMinutes) : '',
  maxHoursPerWeek:
    policy?.maxHoursPerWeek != null ? String(policy.maxHoursPerWeek) : '',
});

interface BookingPolicyEditorProps {
  resourceTypes: ResourceTypeResponse[];
  policies: BookingPolicyResponse[];
  onSavePolicy: (
    resourceTypeId: string,
    payload: UpsertBookingPolicyPayload,
  ) => Promise<void>;
  onResetPolicy: (resourceTypeId: string) => Promise<void>;
}

export function BookingPolicyEditor({
  resourceTypes,
  policies,
  onSavePolicy,
  onResetPolicy,
}: BookingPolicyEditorProps) {
  const [selectedTypeId, setSelectedTypeId] = useState<string>(
    () => resourceTypes[0]?.id ?? '',
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (!selectedTypeId && resourceTypes.length > 0) {
      setSelectedTypeId(resourceTypes[0].id);
    }
  }, [resourceTypes, selectedTypeId]);

  const currentPolicy = policies.find(p => p.resourceTypeId === selectedTypeId);
  const currentType = resourceTypes.find(t => t.id === selectedTypeId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PolicyFormValues>({
    resolver: yupResolver(policySchema),
    defaultValues: toFormDefaults(currentPolicy),
  });

  useEffect(() => {
    reset(toFormDefaults(currentPolicy));
    setFormError(null);
  }, [currentPolicy, reset, selectedTypeId]);

  const handleFormSubmit = async (values: PolicyFormValues) => {
    if (!selectedTypeId) return;
    setFormError(null);
    setSuccessMsg(null);
    try {
      await onSavePolicy(selectedTypeId, {
        requireLogin: values.requireLogin,
        holdMinutes: Number(values.holdMinutes),
        depositPercent: Number(values.depositPercent),
        freeCancelHours: Number(values.freeCancelHours),
        minAdvanceMinutes: Number(values.minAdvanceMinutes),
        maxAdvanceDays: Number(values.maxAdvanceDays),
        minDurationMinutes: values.minDurationMinutes.trim()
          ? Number(values.minDurationMinutes.trim())
          : null,
        maxDurationMinutes: values.maxDurationMinutes.trim()
          ? Number(values.maxDurationMinutes.trim())
          : null,
        maxHoursPerWeek: values.maxHoursPerWeek.trim()
          ? Number(values.maxHoursPerWeek.trim())
          : null,
      });
      setSuccessMsg(
        `Đã lưu chính sách đặt chỗ cho "${currentType?.name ?? 'loại tài nguyên'}".`,
      );
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Không thể lưu chính sách lúc này.',
      );
    }
  };

  const handleReset = async () => {
    if (!selectedTypeId || !currentPolicy) return;
    setIsResetting(true);
    setFormError(null);
    setSuccessMsg(null);
    try {
      await onResetPolicy(selectedTypeId);
      setSuccessMsg('Đã khôi phục về chính sách mặc định.');
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Không thể khôi phục chính sách.',
      );
    } finally {
      setIsResetting(false);
    }
  };

  if (resourceTypes.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center text-[13.5px] text-[#475569]">
        Chưa có loại tài nguyên nào để thiết lập chính sách đặt chỗ.
      </div>
    );
  }

  const getInputClass = (hasError?: boolean) =>
    `w-full h-[42px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
      hasError
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
        : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
    }`;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[17px] font-extrabold text-[#0F172A]">
          Chính sách đặt chỗ & Đặt cọc theo loại tài nguyên
        </h3>
        <p className="mt-1 text-[13px] text-[#475569]">
          Thiết lập thời gian giữ chỗ tạm, tỷ lệ đặt cọc và quy tắc hủy miễn phí cho từng nhóm sân hoặc phòng.
        </p>
      </div>

      {/* ResourceType Selector Pills */}
      <div
        role="tablist"
        aria-label="Chọn loại tài nguyên cấu hình chính sách"
        className="flex flex-wrap gap-2"
      >
        {resourceTypes.map(type => {
          const isConfigured = policies.some(p => p.resourceTypeId === type.id);
          const isSelected = type.id === selectedTypeId;
          return (
            <button
              key={type.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedTypeId(type.id);
                setSuccessMsg(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0] shadow-xs'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConfigured ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'
                }`}
                aria-hidden="true"
              />
              <span>{type.name}</span>
              <span className="text-[11px] font-medium opacity-75">
                {isConfigured ? 'Đã cài' : 'Mặc định'}
              </span>
            </button>
          );
        })}
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          <span>{formError}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-[13px] font-semibold text-[#059669]"
        >
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        noValidate
        className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="policy-hold-minutes"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Thời gian giữ chỗ tạm (phút)
            </label>
            <input
              id="policy-hold-minutes"
              type="number"
              min={1}
              max={60}
              {...register('holdMinutes', { valueAsNumber: true })}
              className={getInputClass(Boolean(errors.holdMinutes))}
            />
            {errors.holdMinutes && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.holdMinutes.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-deposit-percent"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Tỷ lệ đặt cọc (%)
            </label>
            <input
              id="policy-deposit-percent"
              type="number"
              min={0}
              max={100}
              {...register('depositPercent', { valueAsNumber: true })}
              className={getInputClass(Boolean(errors.depositPercent))}
            />
            {errors.depositPercent && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.depositPercent.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-free-cancel"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Hủy miễn phí trước (giờ)
            </label>
            <input
              id="policy-free-cancel"
              type="number"
              min={0}
              {...register('freeCancelHours', { valueAsNumber: true })}
              className={getInputClass(Boolean(errors.freeCancelHours))}
            />
            {errors.freeCancelHours && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.freeCancelHours.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-min-advance"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Đặt trước tối thiểu (phút)
            </label>
            <input
              id="policy-min-advance"
              type="number"
              min={0}
              {...register('minAdvanceMinutes', { valueAsNumber: true })}
              className={getInputClass(Boolean(errors.minAdvanceMinutes))}
            />
            {errors.minAdvanceMinutes && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.minAdvanceMinutes.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-max-advance"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Đặt trước tối đa (ngày)
            </label>
            <input
              id="policy-max-advance"
              type="number"
              min={1}
              max={365}
              {...register('maxAdvanceDays', { valueAsNumber: true })}
              className={getInputClass(Boolean(errors.maxAdvanceDays))}
            />
            {errors.maxAdvanceDays && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.maxAdvanceDays.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-max-hours-week"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Tối đa giờ / tuần / khách
            </label>
            <input
              id="policy-max-hours-week"
              type="number"
              step="0.5"
              placeholder="Không giới hạn"
              {...register('maxHoursPerWeek')}
              className={getInputClass(Boolean(errors.maxHoursPerWeek))}
            />
            {errors.maxHoursPerWeek && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.maxHoursPerWeek.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-min-duration"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Thời lượng đặt tối thiểu (phút)
            </label>
            <input
              id="policy-min-duration"
              type="number"
              placeholder={`Mặc định ${currentType?.slotMinutes ?? 60} phút`}
              {...register('minDurationMinutes')}
              className={getInputClass(Boolean(errors.minDurationMinutes))}
            />
            {errors.minDurationMinutes && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.minDurationMinutes.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="policy-max-duration"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Thời lượng đặt tối đa (phút)
            </label>
            <input
              id="policy-max-duration"
              type="number"
              placeholder="Không giới hạn"
              {...register('maxDurationMinutes')}
              className={getInputClass(Boolean(errors.maxDurationMinutes))}
            />
            {errors.maxDurationMinutes && (
              <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B91C1C]">
                {errors.maxDurationMinutes.message}
              </p>
            )}
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            {...register('requireLogin')}
            className="h-4 w-4 rounded accent-[#329DD2] cursor-pointer"
          />
          <span className="text-[13.5px] font-semibold text-[#0F172A]">
            Bắt buộc khách đăng nhập tài khoản trước khi đặt chỗ
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
          {currentPolicy ? (
            <button
              type="button"
              disabled={isResetting}
              onClick={handleReset}
              className="h-[40px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-4 text-[13px] font-semibold text-[#B91C1C] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isResetting ? 'Đang khôi phục...' : 'Xóa cấu hình riêng'}
            </button>
          ) : (
            <span className="text-[12.5px] text-[#64748B]">
              Đang áp dụng thông số mặc định của hệ thống.
            </span>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Đang lưu...' : 'Lưu chính sách'}
          </button>
        </div>
      </form>
    </div>
  );
}
