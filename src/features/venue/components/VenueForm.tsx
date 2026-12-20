'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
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
    .required('Địa chỉ không được để trống')
    .max(255, 'Địa chỉ tối đa 255 ký tự'),
  ward: yup.string().trim().max(100, 'Phường/Xã tối đa 100 ký tự').default(''),
  district: yup
    .string()
    .trim()
    .max(100, 'Quận/Huyện tối đa 100 ký tự')
    .default(''),
  city: yup
    .string()
    .trim()
    .required('Tỉnh/Thành phố không được để trống')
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

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-5"
    >
      {formError && (
        <div
          role="alert"
          className="border-2 border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B42318]"
        >
          {formError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="border-2 border-[#14213D] bg-[#E8F7EE] px-3.5 py-2.5 text-[13px] font-semibold text-[#0F5132]"
        >
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="venue-name"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Tên cơ sở <span className="text-[#B42318]">*</span>
          </label>
          <input
            id="venue-name"
            type="text"
            placeholder="Sân cầu lông FitZone Nguyễn Trãi"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="venue-slug"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Đường dẫn đặt lịch <span className="text-[#B42318]">*</span>
          </label>
          <div className="flex items-stretch">
            <span className="inline-flex items-center px-3 border-2 border-r-0 border-[#14213D] bg-[#EEF2F6] text-[13px] font-bold text-[#4F5F75]">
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
              className="w-full h-[44px] px-3 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
            />
          </div>
          {errors.slug ? (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              {errors.slug.message}
            </p>
          ) : slugStatus === 'checking' ? (
            <p className="mt-1 text-[12px] text-[#4F5F75]">
              Đang kiểm tra đường dẫn...
            </p>
          ) : slugStatus === 'available' ? (
            <p className="mt-1 text-[12px] font-semibold text-[#0F5132]">
              Đường dẫn khả dụng: /{watchedSlug.trim().toLowerCase()}
            </p>
          ) : slugStatus === 'taken' ? (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              Đường dẫn này đã được sử dụng, vui lòng chọn slug khác.
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label
            htmlFor="venue-address"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Địa chỉ chi tiết <span className="text-[#B42318]">*</span>
          </label>
          <input
            id="venue-address"
            type="text"
            placeholder="Số 123 Nguyễn Trãi"
            aria-invalid={Boolean(errors.address)}
            {...register('address')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.address && (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              {errors.address.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="venue-ward"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Phường / Xã
          </label>
          <input
            id="venue-ward"
            type="text"
            placeholder="Thượng Đình"
            {...register('ward')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
        </div>

        <div>
          <label
            htmlFor="venue-district"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Quận / Huyện
          </label>
          <input
            id="venue-district"
            type="text"
            placeholder="Thanh Xuân"
            {...register('district')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
        </div>

        <div>
          <label
            htmlFor="venue-city"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Tỉnh / Thành phố <span className="text-[#B42318]">*</span>
          </label>
          <input
            id="venue-city"
            type="text"
            placeholder="Hà Nội"
            aria-invalid={Boolean(errors.city)}
            {...register('city')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.city && (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              {errors.city.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="venue-phone"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Số điện thoại liên hệ
          </label>
          <input
            id="venue-phone"
            type="tel"
            placeholder="0901234567"
            {...register('phone')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
        </div>

        <div>
          <label
            htmlFor="venue-contact-email"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Email liên hệ cơ sở
          </label>
          <input
            id="venue-contact-email"
            type="email"
            placeholder="lienhe@fitzone.vn"
            aria-invalid={Boolean(errors.contactEmail)}
            {...register('contactEmail')}
            className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.contactEmail && (
            <p role="alert" className="mt-1 text-[12px] font-semibold text-[#B42318]">
              {errors.contactEmail.message}
            </p>
          )}
        </div>

        {mode === 'edit' && (
          <div>
            <label
              htmlFor="venue-status"
              className="block text-[13px] font-bold text-[#14213D] mb-1.5"
            >
              Trạng thái hiển thị
            </label>
            <select
              id="venue-status"
              {...register('status')}
              className="w-full h-[44px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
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
          className="block text-[13px] font-bold text-[#14213D] mb-1.5"
        >
          Mô tả cơ sở
        </label>
        <textarea
          id="venue-description"
          rows={3}
          placeholder="Ví dụ: 8 sân cầu lông thảm tiêu chuẩn, bãi đỗ xe miễn phí..."
          {...register('description')}
          className="w-full px-3.5 py-2.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
        />
      </div>

      {children}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-[46px] px-5 border-2 border-[#14213D] bg-white text-[14px] font-bold text-[#14213D] hover:bg-[#EEF2F6] cursor-pointer"
          >
            Hủy
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting || slugStatus === 'taken'}
          className="h-[46px] px-6 bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
