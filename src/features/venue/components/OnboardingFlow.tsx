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
    <div className="max-w-[860px] mx-auto px-5 sm:px-6 py-8 sm:py-10">
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3.5 py-1 text-[12px] font-bold text-[#1E7EB0]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
            aria-hidden="true"
          />
          Thiết lập Đối tác ĐặtChỗ
        </span>
        <h1 className="mt-3 text-[26px] sm:text-[32px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
          Mở trang đặt lịch đầu tiên của bạn
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[#475569]">
          Hoàn tất 2 bước ngắn để khởi tạo tổ chức (gói Miễn phí) và cấu hình
          cơ sở cùng giờ mở cửa 7 ngày.
        </p>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-7">
        <li
          className={`rounded-2xl border px-5 py-4 transition-all ${
            activeStep === 1
              ? 'bg-[#329DD2] border-[#329DD2] text-white shadow-md shadow-[#329DD2]/25'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
          }`}
        >
          <span className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-wider opacity-90">
            <span>Bước 1</span>
            <span>·</span>
            <span>{activeStep > 1 ? 'Hoàn tất' : 'Đang thực hiện'}</span>
          </span>
          <span className="block text-[15px] font-extrabold mt-1">
            Khởi tạo tổ chức (Tenant)
          </span>
        </li>

        <li
          className={`rounded-2xl border px-5 py-4 transition-all ${
            activeStep === 2
              ? 'bg-[#329DD2] border-[#329DD2] text-white shadow-md shadow-[#329DD2]/25'
              : 'bg-white border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          <span className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-wider opacity-90">
            <span>Bước 2</span>
            <span>·</span>
            <span>{activeStep === 2 ? 'Đang thực hiện' : 'Tiếp theo'}</span>
          </span>
          <span
            className={`block text-[15px] font-extrabold mt-1 ${
              activeStep === 2 ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            Tạo cơ sở & Giờ mở cửa 7 ngày
          </span>
        </li>
      </ol>

      {activeStep === 1 ? (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
          <h2 className="text-[20px] font-extrabold text-[#0F172A]">
            Bước 1: Đặt tên tổ chức / thương hiệu
          </h2>
          <p className="mt-1.5 text-[14px] text-[#475569]">
            Tài khoản của bạn sẽ được nâng lên vai trò Chủ cơ sở (OWNER) với gói{' '}
            <strong className="text-[#0F172A]">Miễn phí (FREE)</strong>.
          </p>

          {tenantError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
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
              <span>{tenantError}</span>
            </div>
          )}

          <form onSubmit={handleCreateTenant} className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="onboarding-tenant-name"
                className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
              >
                Tên tổ chức / Hệ thống cơ sở{' '}
                <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="onboarding-tenant-name"
                type="text"
                value={tenantName}
                onChange={e => setTenantName(e.target.value)}
                placeholder="Ví dụ: Hệ thống Sân Cầu Lông FitZone"
                className="w-full h-[46px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isCreatingTenant}
                className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-6 text-[14px] font-bold shadow-sm shadow-[#329DD2]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>
                  {isCreatingTenant ? 'Đang khởi tạo...' : 'Tiếp tục bước 2'}
                </span>
                {!isCreatingTenant && (
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
          <div className="mb-6 pb-5 border-b border-[#E2E8F0]">
            <h2 className="text-[20px] font-extrabold text-[#0F172A]">
              Bước 2: Thông tin cơ sở đầu tiên
            </h2>
            <p className="mt-1 text-[13.5px] text-[#475569]">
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
            <div className="pt-5 border-t border-[#E2E8F0]">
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
