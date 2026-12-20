'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/api/Fetcher';
import Config from '@/config';
import { authApi } from '@/features/auth/api/authApi';
import { useTokenStore } from '@/stores/tokenStore';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { tenantApi, venueApi } from '../api/venueApi';
import {
  buildDefaultScheduleRows,
  DayScheduleRow,
  rowsToOpeningHoursPayload,
  validateScheduleRows,
} from '../utils/venueHelpers';
import { OpeningHoursEditor } from './OpeningHoursEditor';
import { VenueForm, VenueFormValues } from './VenueForm';

interface OnboardingFlowProps {
  onCompleted?: () => void;
}

export function OnboardingFlow({ onCompleted }: OnboardingFlowProps) {
  const router = useRouter();
  const user = useUserStore(state => state.user);
  const setSession = useTokenStore(state => state.setSession);

  const hasTenant = Boolean(user?.tenantId) && user?.role === EAccountRole.OWNER;

  const [tenantName, setTenantName] = useState('');
  const [tenantError, setTenantError] = useState<string | null>(null);
  const [isCreatingTenant, setIsCreatingTenant] = useState(false);
  const [tenantCreatedName, setTenantCreatedName] = useState<string | null>(
    null,
  );

  const [scheduleRows, setScheduleRows] = useState<DayScheduleRow[]>(() =>
    buildDefaultScheduleRows(),
  );
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const activeStep = hasTenant || tenantCreatedName ? 2 : 1;

  const handleCreateTenant = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const trimmed = tenantName.trim();
    if (!trimmed) {
      setTenantError('Vui lòng nhập tên đơn vị hoặc thương hiệu của bạn.');
      return;
    }
    if (trimmed.length > 120) {
      setTenantError('Tên đơn vị tối đa 120 ký tự.');
      return;
    }

    setTenantError(null);
    setIsCreatingTenant(true);
    try {
      const createdTenant = await tenantApi.createMyTenant({ name: trimmed });
      const currentRefreshToken = useTokenStore.getState().refreshToken;
      if (currentRefreshToken) {
        const refreshedSession = await authApi.refresh(currentRefreshToken);
        setSession(refreshedSession);
      }
      setTenantCreatedName(createdTenant.name);
    } catch (error) {
      if (error instanceof ApiError) {
        setTenantError(error.message);
      } else {
        setTenantError('Không thể khởi tạo tổ chức lúc này. Vui lòng thử lại.');
      }
    } finally {
      setIsCreatingTenant(false);
    }
  };

  const handleCreateFirstVenue = async (values: VenueFormValues) => {
    const validationErr = validateScheduleRows(scheduleRows);
    if (validationErr) {
      setScheduleError(validationErr);
      throw new ApiError(validationErr, 'INVALID_OPENING_HOURS', 400);
    }
    setScheduleError(null);

    await venueApi.createVenue({
      slug: values.slug,
      name: values.name,
      description: values.description || undefined,
      address: values.address,
      ward: values.ward || undefined,
      district: values.district || undefined,
      city: values.city,
      phone: values.phone || undefined,
      contactEmail: values.contactEmail || undefined,
      openingHours: rowsToOpeningHoursPayload(scheduleRows),
    });

    if (onCompleted) {
      onCompleted();
    } else {
      router.replace(Config.PATHNAME.DASHBOARD);
    }
  };

  return (
    <div className="max-w-[820px] mx-auto px-5 sm:px-6 py-8 sm:py-10">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2.5 mb-2">
          <span
            className="inline-block w-6 h-[2px] bg-[#2446D8]"
            aria-hidden="true"
          />
          <span className="text-[12px] font-bold uppercase tracking-wide text-[#2446D8]">
            Thiết lập Chủ cơ sở
          </span>
        </div>
        <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.02em] text-[#14213D]">
          Mở trang đặt lịch đầu tiên của bạn
        </h1>
        <p className="mt-1.5 text-[14px] text-[#4F5F75]">
          Hoàn tất 2 bước ngắn để khởi tạo tổ chức (gói Miễn phí) và cấu hình
          cơ sở cùng giờ mở cửa 7 ngày.
        </p>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <li
          className={`border-2 border-[#14213D] px-4 py-3 ${
            activeStep === 1
              ? 'bg-[#2446D8] text-white shadow-[4px_4px_0_#14213D]'
              : 'bg-[#E8F7EE] text-[#0F5132]'
          }`}
        >
          <span className="block text-[11px] font-bold uppercase tracking-wide opacity-90">
            Bước 1 {activeStep > 1 ? '· Hoàn tất' : '· Đang thực hiện'}
          </span>
          <span className="block text-[14px] font-extrabold mt-0.5">
            Khởi tạo tổ chức (Tenant)
          </span>
        </li>
        <li
          className={`border-2 border-[#14213D] px-4 py-3 ${
            activeStep === 2
              ? 'bg-[#2446D8] text-white shadow-[4px_4px_0_#14213D]'
              : 'bg-white text-[#4F5F75]'
          }`}
        >
          <span className="block text-[11px] font-bold uppercase tracking-wide opacity-90">
            Bước 2 {activeStep === 2 ? '· Đang thực hiện' : '· Tiếp theo'}
          </span>
          <span className="block text-[14px] font-extrabold mt-0.5">
            Tạo cơ sở & Giờ mở cửa 7 ngày
          </span>
        </li>
      </ol>

      {activeStep === 1 ? (
        <div className="bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] p-6 sm:p-8">
          <h2 className="text-[20px] font-extrabold text-[#14213D]">
            Bước 1: Đặt tên tổ chức / thương hiệu
          </h2>
          <p className="mt-1.5 text-[14px] text-[#4F5F75]">
            Tài khoản của bạn sẽ được nâng lên vai trò Chủ cơ sở (OWNER) với gói{' '}
            <strong className="text-[#14213D]">Miễn phí (FREE)</strong>.
          </p>

          {tenantError && (
            <div
              role="alert"
              className="mt-4 border-2 border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B42318]"
            >
              {tenantError}
            </div>
          )}

          <form onSubmit={handleCreateTenant} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="onboarding-tenant-name"
                className="block text-[13px] font-bold text-[#14213D] mb-1.5"
              >
                Tên tổ chức / Hệ thống cơ sở{' '}
                <span className="text-[#B42318]">*</span>
              </label>
              <input
                id="onboarding-tenant-name"
                type="text"
                value={tenantName}
                onChange={e => setTenantName(e.target.value)}
                placeholder="Ví dụ: Hệ thống Sân Cầu Lông FitZone"
                className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isCreatingTenant}
                className="h-[46px] px-6 bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isCreatingTenant
                  ? 'Đang khởi tạo...'
                  : 'Tiếp tục bước 2 →'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] p-6 sm:p-8">
          <div className="mb-5 pb-4 border-b border-[#CBD5E1]">
            <h2 className="text-[20px] font-extrabold text-[#14213D]">
              Bước 2: Thông tin cơ sở đầu tiên
            </h2>
            <p className="mt-1 text-[13px] text-[#4F5F75]">
              {tenantCreatedName
                ? `Tổ chức "${tenantCreatedName}" đã sẵn sàng. Hãy khai báo cơ sở và giờ mở cửa.`
                : 'Khai báo địa điểm, đường dẫn công khai /[slug] và khung giờ mở cửa.'}
            </p>
          </div>

          <VenueForm
            mode="create"
            submitLabel="Hoàn tất & Mở Dashboard"
            onSubmitValues={handleCreateFirstVenue}
          >
            <div className="pt-4 border-t border-[#CBD5E1]">
              <OpeningHoursEditor
                rows={scheduleRows}
                onChange={nextRows => {
                  setScheduleRows(nextRows);
                  if (scheduleError) {
                    setScheduleError(null);
                  }
                }}
                errorMessage={scheduleError}
              />
            </div>
          </VenueForm>
        </div>
      )}
    </div>
  );
}
