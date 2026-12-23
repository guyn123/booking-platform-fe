'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import {
  CreateResourcePayload,
  ResourceResponse,
  ResourceTypeResponse,
  TenantResourceUsageResponse,
  UpdateResourcePayload,
} from '../types';
import {
  buildAttributesForSchema,
  cleanAttributesForPayload,
  parseAttributeSchema,
  RESOURCE_CATEGORY_LABELS,
} from '../utils/attributeSchemaHelpers';
import { DynamicAttributesFields } from './DynamicAttributesFields';

interface ResourceFormValues {
  resourceTypeId: string;
  name: string;
  description: string;
  capacity: string;
  sortOrder: string;
  active: boolean;
}

const resourceFormSchema: yup.ObjectSchema<ResourceFormValues> = yup.object({
  resourceTypeId: yup.string().required('Vui lòng chọn loại sân hoặc phòng'),
  name: yup
    .string()
    .trim()
    .required('Tên sân hoặc phòng không được để trống')
    .max(120, 'Tên tối đa 120 ký tự'),
  description: yup
    .string()
    .trim()
    .max(2000, 'Mô tả tối đa 2000 ký tự')
    .default(''),
  capacity: yup
    .string()
    .trim()
    .test('positive-int', 'Sức chứa phải là số nguyên lớn hơn 0', val => {
      if (!val) return true;
      const num = Number(val);
      return Number.isInteger(num) && num > 0;
    })
    .default(''),
  sortOrder: yup
    .string()
    .trim()
    .test('valid-int', 'Thứ tự hiển thị phải là số nguyên', val => {
      if (!val) return true;
      return Number.isInteger(Number(val));
    })
    .default('0'),
  active: yup.boolean().required().default(true),
});

interface ResourceFormProps {
  mode: 'create' | 'edit';
  resourceTypes: ResourceTypeResponse[];
  initialResource?: ResourceResponse;
  usage: TenantResourceUsageResponse | null;
  onCreate?: (payload: CreateResourcePayload) => Promise<void>;
  onUpdate?: (payload: UpdateResourcePayload) => Promise<void>;
  onCancel: () => void;
}

export function ResourceForm({
  mode,
  resourceTypes,
  initialResource,
  usage,
  onCreate,
  onUpdate,
  onCancel,
}: ResourceFormProps) {
  const isAtQuotaLimit =
    usage !== null &&
    usage.maxResources !== null &&
    usage.activeResources >= usage.maxResources;

  const defaultTypeId =
    initialResource?.resourceTypeId ?? resourceTypes[0]?.id ?? '';

  const defaultActive =
    mode === 'edit'
      ? (initialResource?.active ?? true)
      : !isAtQuotaLimit;

  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResourceFormValues>({
    resolver: yupResolver(resourceFormSchema),
    defaultValues: {
      resourceTypeId: defaultTypeId,
      name: initialResource?.name ?? '',
      description: initialResource?.description ?? '',
      capacity:
        initialResource?.capacity != null
          ? String(initialResource.capacity)
          : '',
      sortOrder: String(initialResource?.sortOrder ?? 0),
      active: defaultActive,
    },
  });

  const selectedTypeId = watch('resourceTypeId');
  const watchedActive = watch('active');

  const selectedType = useMemo(
    () => resourceTypes.find(t => t.id === selectedTypeId) ?? null,
    [resourceTypes, selectedTypeId],
  );

  const schemaFields = useMemo(
    () => parseAttributeSchema(selectedType?.attributeSchema),
    [selectedType],
  );

  const [attributeValues, setAttributeValues] = useState<
    Record<string, unknown>
  >(() =>
    buildAttributesForSchema(
      parseAttributeSchema(
        resourceTypes.find(t => t.id === defaultTypeId)?.attributeSchema,
      ),
      initialResource?.attributes,
    ),
  );

  useEffect(() => {
    setAttributeValues(prev =>
      buildAttributesForSchema(schemaFields, {
        ...(initialResource?.attributes ?? {}),
        ...prev,
      }),
    );
  }, [initialResource?.attributes, schemaFields]);

  const willExceedQuota =
    isAtQuotaLimit &&
    watchedActive &&
    (mode === 'create' || !initialResource?.active);

  const handleAttributeChange = (key: string, value: unknown) => {
    setAttributeValues(prev => ({ ...prev, [key]: value }));
  };

  const handleFormSubmit = async (values: ResourceFormValues) => {
    setFormError(null);
    const cleanedAttributes = cleanAttributesForPayload(
      schemaFields,
      attributeValues,
    );
    const capacity = values.capacity.trim() ? Number(values.capacity.trim()) : null;
    const sortOrder = values.sortOrder.trim() ? Number(values.sortOrder.trim()) : 0;

    try {
      if (mode === 'create' && onCreate) {
        await onCreate({
          resourceTypeId: values.resourceTypeId,
          name: values.name.trim(),
          description: values.description.trim() || undefined,
          capacity,
          attributes: cleanedAttributes,
          active: values.active,
          sortOrder,
        });
      } else if (mode === 'edit' && onUpdate && initialResource) {
        await onUpdate({
          resourceTypeId: values.resourceTypeId,
          name: values.name.trim(),
          description: values.description.trim() || undefined,
          capacity,
          attributes: cleanedAttributes,
          active: values.active,
          sortOrder,
          version: initialResource.version,
        });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'RESOURCE_NAME_ALREADY_EXISTS') {
          setError('name', { message: error.message });
        }
        if (error.fieldErrors?.name) {
          setError('name', { message: error.fieldErrors.name });
        }
        if (error.fieldErrors?.capacity) {
          setError('capacity', { message: error.fieldErrors.capacity });
        }
        setFormError(error.message);
      } else {
        setFormError('Không thể lưu tài nguyên lúc này. Vui lòng thử lại.');
      }
    }
  };

  const getFieldClass = (hasError?: boolean) =>
    `w-full h-[44px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
      hasError
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
        : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
    }`;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="rounded-2xl bg-white border border-[#329DD2]/40 shadow-sm p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h3 className="text-[17px] font-extrabold text-[#0F172A]">
            {mode === 'create'
              ? 'Thêm sân / phòng mới'
              : `Chỉnh sửa: ${initialResource?.name}`}
          </h3>
          <p className="text-[13px] text-[#475569] mt-0.5">
            Chọn loại tài nguyên để hệ thống hiển thị các trường thuộc tính phù hợp.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl px-3 py-1.5 text-[13px] font-semibold text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
        >
          Đóng
        </button>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M8 4.8V8.5M8 11.2H8.01"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span>{formError}</span>
        </div>
      )}

      {willExceedQuota && (
        <div
          role="status"
          className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-3 text-[13px] font-semibold text-[#B45309]"
        >
          Gói {usage?.planCode} đã đạt giới hạn {usage?.activeResources}/
          {usage?.maxResources} tài nguyên đang hoạt động. Bạn hãy bỏ chọn
          &ldquo;Cho phép đặt chỗ&rdquo; để lưu ở trạng thái tạm ẩn hoặc tạm ẩn
          bớt một sân khác.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="resource-type-select"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Loại tài nguyên <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="resource-type-select"
            aria-invalid={Boolean(errors.resourceTypeId)}
            {...register('resourceTypeId')}
            className={`${getFieldClass(Boolean(errors.resourceTypeId))} cursor-pointer`}
          >
            <option value="">— Chọn loại sân / phòng —</option>
            {resourceTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.name} ({RESOURCE_CATEGORY_LABELS[type.category]} ·{' '}
                {type.slotMinutes} phút/ca)
              </option>
            ))}
          </select>
          {errors.resourceTypeId && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.resourceTypeId.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="resource-name-input"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Tên sân / phòng <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="resource-name-input"
            type="text"
            placeholder="Ví dụ: Sân số 01, Phòng A101"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
            className={getFieldClass(Boolean(errors.name))}
          />
          {errors.name && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="resource-capacity-input"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Sức chứa tối đa (người)
          </label>
          <input
            id="resource-capacity-input"
            type="number"
            min={1}
            placeholder="Ví dụ: 4 hoặc 10"
            aria-invalid={Boolean(errors.capacity)}
            {...register('capacity')}
            className={getFieldClass(Boolean(errors.capacity))}
          />
          {errors.capacity && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.capacity.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="resource-sort-order-input"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Thứ tự hiển thị
          </label>
          <input
            id="resource-sort-order-input"
            type="number"
            placeholder="0"
            aria-invalid={Boolean(errors.sortOrder)}
            {...register('sortOrder')}
            className={getFieldClass(Boolean(errors.sortOrder))}
          />
          {errors.sortOrder && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.sortOrder.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="resource-description-input"
          className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
        >
          Mô tả ngắn
        </label>
        <textarea
          id="resource-description-input"
          rows={2}
          placeholder="Ví dụ: Sân góc thoáng mát, thảm mới lắp năm 2026..."
          {...register('description')}
          className="w-full rounded-xl px-3.5 py-2.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
        />
      </div>

      <DynamicAttributesFields
        fields={schemaFields}
        values={attributeValues}
        onChange={handleAttributeChange}
        resourceTypeName={selectedType?.name}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E8F0]">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            {...register('active')}
            className="h-4 w-4 rounded accent-[#329DD2] cursor-pointer"
          />
          <span className="text-[13.5px] font-semibold text-[#0F172A]">
            Cho phép đặt chỗ (Đang mở)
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
            disabled={isSubmitting || willExceedQuota}
            className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-5 text-[13.5px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? 'Đang lưu...'
              : mode === 'create'
                ? 'Tạo sân / phòng'
                : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </form>
  );
}
