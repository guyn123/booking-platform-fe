'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import {
  SearchableSelect,
  SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import {
  findProvinceByName,
  getProvinceSearchKeywords,
  loadVnAdminUnits,
  VnProvince,
} from '@/lib/vnAdminUnits';
import { venueApi } from '../api/venueApi';
import { VenueResponse, VenueStatus } from '../types';
import {
  isValidSlugFormat,
  SLUG_REGEX,
  toVietnameseSlug,
} from '../utils/venueHelpers';

export interface VenueFormValues {
  name: string;
  slug: string;
  address: string;
  ward: string;
  district: string;
  city: string;
  phone: string;
  contactEmail: string;
  description: string;
  status: VenueStatus;
}

const venueFormSchema: yup.ObjectSchema<VenueFormValues> = yup.object({
  name: yup
    .string()
    .trim()
    .required('Tên cơ sở không được để trống')
    .max(150, 'Tên cơ sở tối đa 150 ký tự'),
  slug: yup
    .string()
    .trim()
    .lowercase()
    .required('Đường dẫn (slug) không được để trống')
    .min(3, 'Đường dẫn tối thiểu 3 ký tự')
    .max(60, 'Đường dẫn tối đa 60 ký tự')
    .matches(
      SLUG_REGEX,
      'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang (vd: fitzone-nguyen-trai)',
    ),
  address: yup
    .string()
    .trim()
    .required('Địa chỉ chi tiết không được để trống')
    .max(255, 'Địa chỉ chi tiết tối đa 255 ký tự'),
  ward: yup
    .string()
    .trim()
    .required('Vui lòng chọn Phường / Xã / Đặc khu')
    .max(100, 'Phường/Xã tối đa 100 ký tự'),
  district: yup
    .string()
    .trim()
    .max(100, 'Quận/Huyện tối đa 100 ký tự')
    .default(''),
  city: yup
    .string()
    .trim()
    .required('Vui lòng chọn Tỉnh / Thành phố')
    .max(100, 'Tỉnh/Thành phố tối đa 100 ký tự'),
  phone: yup
    .string()
    .trim()
    .max(20, 'Số điện thoại tối đa 20 ký tự')
    .default(''),
  contactEmail: yup
    .string()
    .trim()
    .test(
      'optional-email',
      'Email liên hệ không đúng định dạng',
      val => !val || yup.string().email().isValidSync(val),
    )
    .max(150, 'Email liên hệ tối đa 150 ký tự')
    .default(''),
  description: yup
    .string()
    .trim()
    .max(2000, 'Mô tả tối đa 2000 ký tự')
    .default(''),
  status: yup
    .mixed<VenueStatus>()
    .oneOf(['ACTIVE', 'HIDDEN'])
    .required()
    .default('ACTIVE'),
});

interface VenueFormProps {
  mode: 'create' | 'edit';
  initialVenue?: VenueResponse;
  submitLabel: string;
  onSubmitValues: (values: VenueFormValues) => Promise<void>;
  onCancel?: () => void;
  successMessage?: string | null;
  children?: React.ReactNode;
}

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken';

const toFormDefaults = (venue?: VenueResponse): VenueFormValues => ({
  name: venue?.name ?? '',
  slug: venue?.slug ?? '',
  address: venue?.address ?? '',
  ward: venue?.ward ?? '',
  district: venue?.district ?? '',
  city: venue?.city ?? '',
  phone: venue?.phone ?? '',
  contactEmail: venue?.contactEmail ?? '',
  description: venue?.description ?? '',
  status: venue?.status ?? 'ACTIVE',
});

export function VenueForm({
  mode,
  initialVenue,
  submitLabel,
  onSubmitValues,
  onCancel,
  successMessage,
  children,
}: VenueFormProps) {
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [provinces, setProvinces] = useState<VnProvince[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(true);
  const [provincesError, setProvincesError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoadingProvinces(true);
    setProvincesError(null);
    loadVnAdminUnits()
      .then(data => {
        if (active) {
          setProvinces(data);
        }
      })
      .catch(() => {
        if (active) {
          setProvincesError(
            'Không tải được danh mục hành chính. Vui lòng tải lại trang.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingProvinces(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VenueFormValues>({
    resolver: yupResolver(venueFormSchema),
    defaultValues: toFormDefaults(initialVenue),
  });

  useEffect(() => {
    reset(toFormDefaults(initialVenue));
    setSlugTouched(mode === 'edit');
    setSlugStatus('idle');
    setFormError(null);
  }, [initialVenue, mode, reset]);

  const watchedName = watch('name');
  const watchedSlug = watch('slug');
  const watchedCity = watch('city');
  const watchedWard = watch('ward');

  const selectedProvince = useMemo(
    () => findProvinceByName(provinces, watchedCity),
    [provinces, watchedCity],
  );

  const provinceOptions = useMemo<SearchableSelectOption[]>(
    () =>
      provinces.map(province => ({
        value: province.name,
        label: province.name,
        keywords: getProvinceSearchKeywords(province),
      })),
    [provinces],
  );

  const wardOptions = useMemo<SearchableSelectOption[]>(() => {
    if (!selectedProvince) {
      return [];
    }
    return selectedProvince.wards.map(wardName => ({
      value: wardName,
      label: wardName,
    }));
  }, [selectedProvince]);

  const handleProvinceChange = (nextCity: string) => {
    setValue('city', nextCity, { shouldValidate: true, shouldDirty: true });
    setValue('ward', '', { shouldValidate: false, shouldDirty: true });
    setValue('district', '', { shouldValidate: false, shouldDirty: true });
  };

  const handleWardChange = (nextWard: string) => {
    setValue('ward', nextWard, { shouldValidate: true, shouldDirty: true });
    setValue('district', '', { shouldValidate: false, shouldDirty: true });
  };

  useEffect(() => {
    if (mode === 'create' && !slugTouched) {
      setValue('slug', toVietnameseSlug(watchedName), { shouldValidate: false });
    }
  }, [mode, setValue, slugTouched, watchedName]);

  useEffect(() => {
    const normalized = watchedSlug.trim().toLowerCase();
    if (!isValidSlugFormat(normalized)) {
      setSlugStatus('idle');
      return;
    }
    if (mode === 'edit' && normalized === initialVenue?.slug) {
      setSlugStatus('available');
      return;
    }

    let cancelled = false;
    setSlugStatus('checking');
    const timer = window.setTimeout(() => {
      venueApi
        .checkSlug(normalized, initialVenue?.id)
        .then(res => {
          if (cancelled) return;
          setSlugStatus(res.available ? 'available' : 'taken');
        })
        .catch(() => {
          if (!cancelled) {
            setSlugStatus('idle');
          }
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [initialVenue?.id, initialVenue?.slug, mode, watchedSlug]);

  const handleFormSubmit = async (values: VenueFormValues) => {
    setFormError(null);
    try {
      await onSubmitValues({
        ...values,
        slug: values.slug.trim().toLowerCase(),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'VENUE_SLUG_ALREADY_EXISTS') {
          setSlugStatus('taken');
          setError('slug', { message: error.message });
        }
        if (error.fieldErrors) {
          const fields: Array<keyof VenueFormValues> = [
            'name',
            'slug',
            'address',
            'ward',
            'district',
            'city',
            'phone',
            'contactEmail',
            'description',
          ];
          fields.forEach(field => {
            const msg = error.fieldErrors?.[field];
            if (msg) {
              setError(field, { message: msg });
            }
          });
        }
        setFormError(error.message);
      } else {
        setFormError('Không thể lưu thông tin cơ sở. Vui lòng thử lại.');
      }
    }
  };

  const slugField = register('slug');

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
      className="space-y-5"
    >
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

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-[13px] font-semibold text-[#059669]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" fill="#10B981" />
            <path
              d="M5 8.2L7 10.2L11 6"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="venue-name"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Tên cơ sở <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="venue-name"
            type="text"
            placeholder="Sân cầu lông FitZone Nguyễn Trãi"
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
            htmlFor="venue-slug"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Đường dẫn đặt lịch <span className="text-[#DC2626]">*</span>
          </label>
          <div className="flex items-stretch">
            <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-[#CBD5E1] bg-[#F8FAFC] text-[13px] font-bold text-[#64748B]">
              /
            </span>
            <input
              id="venue-slug"
              type="text"
              placeholder="fitzone-nguyen-trai"
              aria-invalid={Boolean(errors.slug) || slugStatus === 'taken'}
              {...slugField}
              onChange={event => {
                setSlugTouched(true);
                slugField.onChange(event);
              }}
              className={`w-full h-[44px] rounded-r-xl px-3 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
                Boolean(errors.slug) || slugStatus === 'taken'
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                  : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
              }`}
            />
          </div>
          {errors.slug ? (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.slug.message}
            </p>
          ) : slugStatus === 'checking' ? (
            <p className="mt-1.5 text-[12px] text-[#64748B]">
              Đang kiểm tra đường dẫn...
            </p>
          ) : slugStatus === 'available' ? (
            <p className="mt-1.5 text-[12px] font-semibold text-[#059669]">
              Đường dẫn khả dụng: /{watchedSlug.trim().toLowerCase()}
            </p>
          ) : slugStatus === 'taken' ? (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              Đường dẫn này đã được sử dụng, vui lòng chọn slug khác.
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="venue-city"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Tỉnh / Thành phố <span className="text-[#DC2626]">*</span>
          </label>
          <SearchableSelect
            id="venue-city"
            value={selectedProvince?.name ?? watchedCity}
            options={provinceOptions}
            onChange={handleProvinceChange}
            placeholder="Chọn Tỉnh / Thành phố"
            searchPlaceholder="Tìm tỉnh / thành phố (vd: Ha Noi, HCM, Da Nang)..."
            emptyText="Không tìm thấy tỉnh / thành phố phù hợp"
            loading={isLoadingProvinces}
            hasError={Boolean(errors.city)}
            ariaDescribedBy={errors.city ? 'venue-city-error' : undefined}
          />
          {errors.city && (
            <p
              id="venue-city-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.city.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="venue-ward"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Phường / Xã / Đặc khu <span className="text-[#DC2626]">*</span>
          </label>
          <SearchableSelect
            id="venue-ward"
            value={watchedWard}
            options={wardOptions}
            onChange={handleWardChange}
            placeholder={
              selectedProvince
                ? 'Chọn Phường / Xã / Đặc khu'
                : 'Chọn Tỉnh / Thành phố trước'
            }
            searchPlaceholder="Tìm phường / xã / đặc khu (không cần dấu)..."
            emptyText="Không tìm thấy phường / xã / đặc khu phù hợp"
            disabled={!selectedProvince}
            loading={isLoadingProvinces}
            hasError={Boolean(errors.ward)}
            ariaDescribedBy={errors.ward ? 'venue-ward-error' : undefined}
          />
          {errors.ward && (
            <p
              id="venue-ward-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.ward.message}
            </p>
          )}
        </div>

        <div className="md:col-span-2 -mt-2">
          {provincesError ? (
            <p role="alert" className="text-[12px] font-semibold text-[#B91C1C]">
              {provincesError}
            </p>
          ) : (
            <p className="text-[12px] text-[#64748B]">
              Danh mục hành chính 2 cấp mới của Việt Nam (34 Tỉnh/Thành phố ·
              3.321 Phường/Xã/Đặc khu).
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="venue-address"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Địa chỉ chi tiết <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="venue-address"
            type="text"
            placeholder="Số 78 Nguyễn Trãi (số nhà, tên đường, ngõ/ngách)"
            aria-invalid={Boolean(errors.address)}
            {...register('address')}
            className={getFieldClass(Boolean(errors.address))}
          />
          {errors.address && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.address.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="venue-phone"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Số điện thoại liên hệ
          </label>
          <input
            id="venue-phone"
            type="tel"
            placeholder="0901234567"
            {...register('phone')}
            className={getFieldClass(false)}
          />
        </div>

        <div>
          <label
            htmlFor="venue-contact-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email liên hệ cơ sở
          </label>
          <input
            id="venue-contact-email"
            type="email"
            placeholder="lienhe@fitzone.vn"
            aria-invalid={Boolean(errors.contactEmail)}
            {...register('contactEmail')}
            className={getFieldClass(Boolean(errors.contactEmail))}
          />
          {errors.contactEmail && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.contactEmail.message}
            </p>
          )}
        </div>

        {mode === 'edit' && (
          <div>
            <label
              htmlFor="venue-status"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Trạng thái hiển thị
            </label>
            <select
              id="venue-status"
              {...register('status')}
              className={`${getFieldClass(false)} cursor-pointer`}
            >
              <option value="ACTIVE">Đang hoạt động (Công khai)</option>
              <option value="HIDDEN">Tạm ẩn</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="venue-description"
          className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
        >
          Mô tả cơ sở
        </label>
        <textarea
          id="venue-description"
          rows={3}
          placeholder="Ví dụ: 8 sân cầu lông thảm tiêu chuẩn, bãi đỗ xe miễn phí..."
          {...register('description')}
          className="w-full rounded-xl px-3.5 py-2.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
        />
      </div>

      {children}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-[46px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] px-5 text-[14px] font-semibold text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            Hủy
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting || slugStatus === 'taken'}
          className="h-[46px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-6 text-[14px] font-bold shadow-sm shadow-[#329DD2]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isSubmitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
