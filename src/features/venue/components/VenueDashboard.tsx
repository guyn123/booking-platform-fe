'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/api/Fetcher';
import { CustomerFlagsPanel } from '@/features/customer-flags/components/CustomerFlagsPanel';
import { operationsCalendarApi } from '@/features/operations-calendar/api/operationsCalendarApi';
import { OperationsCalendarPanel } from '@/features/operations-calendar/components/OperationsCalendarPanel';
import { VenueBankAccountPanel } from '@/features/payment/components/VenueBankAccountPanel';
import { VenueBankAccountResponse } from '@/features/payment/types';
import { VenuePricingPolicyPanel } from '@/features/pricing-policy/components/VenuePricingPolicyPanel';
import { resourceApi } from '@/features/resource/api/resourceApi';
import { VenueResourcesPanel } from '@/features/resource/components/VenueResourcesPanel';
import { TenantResourceUsageResponse } from '@/features/resource/types';
import { StaffManagementPanel } from '@/features/staff/components/StaffManagementPanel';
import { VenueReportsPanel } from '@/features/reports/components/VenueReportsPanel';
import { VenueImagesPanel } from '@/features/venue-images/components/VenueImagesPanel';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { tenantApi, venueApi } from '../api/venueApi';
import { TenantResponse, VenueResponse } from '../types';
import {
  buildDefaultScheduleRows,
  DayScheduleRow,
  openingHoursToRows,
  rowsToOpeningHoursPayload,
  validateScheduleRows,
} from '../utils/venueHelpers';
import { OnboardingFlow } from './OnboardingFlow';
import { OpeningHoursEditor } from './OpeningHoursEditor';
import { VenueForm, VenueFormValues } from './VenueForm';

type EditorTab =
  | 'schedule'
  | 'customer-flags'
  | 'reports'
  | 'info'
  | 'hours'
  | 'resources'
  | 'pricing-policy'
  | 'payment'
  | 'images'
  | 'staff';

export function VenueDashboard() {
  const user = useUserStore(state => state.user);

  const [tenant, setTenant] = useState<TenantResponse | null>(null);
  const [venues, setVenues] = useState<VenueResponse[]>([]);
  const [resourceUsage, setResourceUsage] =
    useState<TenantResourceUsageResponse | null>(null);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('schedule');
  const [isCreatingVenue, setIsCreatingVenue] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [venueSaveSuccess, setVenueSaveSuccess] = useState<string | null>(null);
  const [hoursRows, setHoursRows] = useState<DayScheduleRow[]>(() =>
    buildDefaultScheduleRows(),
  );
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [hoursSuccess, setHoursSuccess] = useState<string | null>(null);

  const [newVenueHours, setNewVenueHours] = useState<DayScheduleRow[]>(() =>
    buildDefaultScheduleRows(),
  );
  const [newVenueHoursError, setNewVenueHoursError] = useState<string | null>(
    null,
  );

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const userId = user?.id;
  const userTenantId = user?.tenantId;
  const userRole = user?.role;
  const isOwner = userRole === EAccountRole.OWNER;
  const isStaff = userRole === EAccountRole.STAFF;
  const canOperateSchedule = isOwner || isStaff;

  const loadWorkspace = useCallback(async () => {
    if (!userId) {
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      if (!userTenantId) {
        setTenant(null);
        setVenues([]);
        return;
      }

      const fetchedTenant = await tenantApi.getMyTenant();
      setTenant(fetchedTenant);

      if (userRole === EAccountRole.OWNER) {
        const [fetchedVenues, fetchedUsage] = await Promise.all([
          venueApi.listMyVenues(),
          resourceApi.getUsage().catch(() => null),
        ]);
        setVenues(fetchedVenues);
        setResourceUsage(fetchedUsage);
        const firstVenue = fetchedVenues[0] ?? null;
        setSelectedVenueId(firstVenue?.id ?? null);
        if (firstVenue) {
          setHoursRows(openingHoursToRows(firstVenue.openingHours));
        }
      } else if (userRole === EAccountRole.STAFF) {
        const fetchedVenues = await operationsCalendarApi.listManageableVenues();
        setVenues(fetchedVenues);
        setResourceUsage(null);
        const firstVenue = fetchedVenues[0] ?? null;
        setSelectedVenueId(firstVenue?.id ?? null);
      }
    } catch (error) {
      if (error instanceof ApiError && error.code === 'TENANT_NOT_FOUND') {
        setTenant(null);
        setVenues([]);
      } else {
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Không thể tải dữ liệu cơ sở.',
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [userId, userRole, userTenantId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const selectedVenue =
    venues.find(venue => venue.id === selectedVenueId) ?? null;

  const handleSelectVenue = (venue: VenueResponse) => {
    setIsCreatingVenue(false);
    setSelectedVenueId(venue.id);
    setHoursRows(openingHoursToRows(venue.openingHours));
    setHoursError(null);
    setHoursSuccess(null);
    setVenueSaveSuccess(null);
    setConfirmDeleteId(null);
  };

  const handleUpdateVenue = async (values: VenueFormValues) => {
    if (!selectedVenue) {
      return;
    }
    setVenueSaveSuccess(null);
    const updated = await venueApi.updateVenue(selectedVenue.id, {
      slug: values.slug,
      name: values.name,
      description: values.description || undefined,
      address: values.address,
      ward: values.ward || undefined,
      district: values.district || undefined,
      city: values.city,
      phone: values.phone || undefined,
      contactEmail: values.contactEmail || undefined,
      status: values.status,
      version: selectedVenue.version,
    });
    setVenues(prev => prev.map(v => (v.id === updated.id ? updated : v)));
    setVenueSaveSuccess('Đã lưu thông tin cơ sở thành công.');
  };

  const handleBankAccountUpdated = (bank: VenueBankAccountResponse) => {
    setVenues(prev =>
      prev.map(v =>
        v.id === bank.venueId
          ? {
              ...v,
              bankBin: bank.bankBin,
              bankShortName: bank.bankShortName,
              bankAccountNo: bank.bankAccountNo,
              bankAccountName: bank.bankAccountName,
              bankConfigured: bank.configured,
              version: bank.version,
            }
          : v,
      ),
    );
  };

  const handleSaveOpeningHours = async () => {
    if (!selectedVenue) {
      return;
    }
    const validationErr = validateScheduleRows(hoursRows);
    if (validationErr) {
      setHoursError(validationErr);
      setHoursSuccess(null);
      return;
    }

    setHoursError(null);
    setHoursSuccess(null);
    setIsSavingHours(true);
    try {
      const savedHours = await venueApi.replaceOpeningHours(
        selectedVenue.id,
        rowsToOpeningHoursPayload(hoursRows),
      );
      setVenues(prev =>
        prev.map(v =>
          v.id === selectedVenue.id ? { ...v, openingHours: savedHours } : v,
        ),
      );
      setHoursRows(openingHoursToRows(savedHours));
      setHoursSuccess('Đã lưu bảng giờ mở cửa 7 ngày thành công.');
    } catch (error) {
      setHoursError(
        error instanceof Error
          ? error.message
          : 'Không thể lưu giờ mở cửa. Vui lòng thử lại.',
      );
    } finally {
      setIsSavingHours(false);
    }
  };

  const handleCreateAdditionalVenue = async (values: VenueFormValues) => {
    const validationErr = validateScheduleRows(newVenueHours);
    if (validationErr) {
      setNewVenueHoursError(validationErr);
      throw new ApiError(validationErr, 'INVALID_OPENING_HOURS', 400);
    }
    setNewVenueHoursError(null);

    const created = await venueApi.createVenue({
      slug: values.slug,
      name: values.name,
      description: values.description || undefined,
      address: values.address,
      ward: values.ward || undefined,
      district: values.district || undefined,
      city: values.city,
      phone: values.phone || undefined,
      contactEmail: values.contactEmail || undefined,
      openingHours: rowsToOpeningHoursPayload(newVenueHours),
    });

    setVenues(prev => [...prev, created]);
    setSelectedVenueId(created.id);
    setHoursRows(openingHoursToRows(created.openingHours));
    setIsCreatingVenue(false);
    setActiveTab('info');
    setNewVenueHours(buildDefaultScheduleRows());
    setVenueSaveSuccess('Đã tạo cơ sở mới thành công.');
  };

  const handleDeleteVenue = async (venueId: string) => {
    setIsDeleting(true);
    try {
      await venueApi.deleteVenue(venueId);
      const remaining = venues.filter(v => v.id !== venueId);
      setVenues(remaining);
      const nextVenue = remaining[0] ?? null;
      setSelectedVenueId(nextVenue?.id ?? null);
      if (nextVenue) {
        setHoursRows(openingHoursToRows(nextVenue.openingHours));
      }
      setConfirmDeleteId(null);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Không thể xóa cơ sở.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 py-8 sm:py-10 space-y-5">
        <div
          role="status"
          aria-busy="true"
          aria-label="Đang tải dữ liệu quản lý cơ sở"
          className="h-24 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs animate-pulse"
        />
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
          <div className="h-72 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs animate-pulse" />
          <div className="h-96 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[760px] mx-auto px-5 sm:px-6 py-10">
        <div
          role="alert"
          className="rounded-2xl bg-white border border-[#FECACA] shadow-sm p-6 sm:p-8"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="8.5" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M11 6.8V11.8M11 15H11.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h1 className="mt-4 text-[19px] font-extrabold text-[#0F172A]">
            Không thể tải trang quản lý cơ sở
          </h1>
          <p className="mt-1.5 text-[14px] text-[#475569]">{loadError}</p>
          <button
            type="button"
            onClick={loadWorkspace}
            className="mt-5 h-[42px] rounded-xl px-5 bg-[#329DD2] hover:bg-[#1E7EB0] text-white font-bold text-[14px] shadow-xs transition-colors cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (isOwner && (!tenant || venues.length === 0)) {
    return <OnboardingFlow onCompleted={loadWorkspace} />;
  }

  if (!canOperateSchedule) {
    return (
      <div className="max-w-[960px] mx-auto px-5 sm:px-6 py-10">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-6 sm:p-8">
          <span className="inline-flex rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
            Cổng đối tác ĐặtChỗ
          </span>
          <h1 className="mt-3 text-[24px] font-extrabold text-[#0F172A]">
            Bảng quản lý cơ sở
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
            {tenant
              ? `Đang thuộc tổ chức ${tenant.name} (gói ${tenant.planName}). Chỉ tài khoản Chủ cơ sở (OWNER) hoặc Nhân viên vận hành (STAFF) mới sử dụng màn hình này.`
              : 'Tài khoản hiện chưa gắn với tổ chức nào.'}
          </p>
        </div>
      </div>
    );
  }

  if (isStaff && venues.length === 0) {
    return (
      <div className="max-w-[960px] mx-auto px-5 sm:px-6 py-10">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-6 sm:p-8">
          <span className="inline-flex rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
            Vận hành tại quầy · {tenant?.name ?? 'ĐặtChỗ'}
          </span>
          <h1 className="mt-3 text-[22px] font-extrabold text-[#0F172A]">
            Chưa có cơ sở nào để vận hành
          </h1>
          <p className="mt-2 text-[14px] text-[#475569]">
            Chủ cơ sở (OWNER) chưa khởi tạo cơ sở nào trong tổ chức của bạn. Vui lòng liên hệ quản lý để thiết lập cơ sở đầu tiên.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-6 py-8 space-y-6">
      {/* Partner Summary Header Card */}
      <section className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6FC] px-3 py-1 text-[11.5px] font-bold text-[#1E7EB0]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
                aria-hidden="true"
              />
              Gói {tenant?.planName ?? 'Miễn phí'}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#475569]">
              {venues.length} cơ sở đang quản lý
            </span>
            {resourceUsage && (
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-3 py-1 text-[12px] font-bold text-[#059669]">
                {resourceUsage.maxResources == null
                  ? `${resourceUsage.activeResources} sân/phòng đang mở`
                  : `${resourceUsage.activeResources}/${resourceUsage.maxResources} sân/phòng đang mở`}
              </span>
            )}
          </div>
          <h1 className="mt-2.5 text-[22px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-[#0F172A]">
            {tenant?.name}
          </h1>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => {
              setIsCreatingVenue(true);
              setNewVenueHours(buildDefaultScheduleRows());
              setNewVenueHoursError(null);
              setVenueSaveSuccess(null);
            }}
            className="inline-flex h-[44px] items-center justify-center gap-2 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-5 text-[14px] font-bold shadow-sm shadow-[#329DD2]/25 transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 3.2V12.8M3.2 8H12.8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Thêm cơ sở mới</span>
          </button>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6 items-start">
        {/* Venue List Sidebar */}
        <aside
          aria-label="Danh sách cơ sở"
          className="rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-4 space-y-3"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
              Cơ sở của bạn
            </h2>
            <span className="text-[12px] font-bold text-[#1E7EB0]">
              {venues.length}
            </span>
          </div>

          <ul role="list" className="space-y-2">
            {venues.map(venue => {
              const isSelected = !isCreatingVenue && venue.id === selectedVenue?.id;
              return (
                <li key={venue.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectVenue(venue)}
                    className={`w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#329DD2] bg-[#EAF6FC]/75 shadow-xs'
                        : 'border-[#E2E8F0] bg-white hover:border-[#329DD2]/50 hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[14px] text-[#0F172A] truncate">
                        {venue.name}
                      </span>
                      <span
                        className={`shrink-0 rounded-full text-[11px] font-bold px-2.5 py-0.5 ${
                          venue.status === 'ACTIVE'
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {venue.status === 'ACTIVE' ? 'Đang mở' : 'Tạm ẩn'}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-[#1E7EB0] truncate">
                      /{venue.slug}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#64748B] truncate">
                      {venue.address}, {venue.city}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main Detail Editor Panel */}
        <section className="min-w-0 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs p-5 sm:p-7">
          {isOwner && isCreatingVenue ? (
            <div>
              <span className="inline-flex rounded-full bg-[#EAF6FC] px-3 py-1 text-[11.5px] font-bold text-[#1E7EB0]">
                Cơ sở mới
              </span>
              <h2 className="mt-2.5 text-[20px] font-extrabold text-[#0F172A]">
                Thêm cơ sở mới
              </h2>
              <p className="mt-1 text-[13.5px] text-[#475569] mb-6">
                Cơ sở mới sẽ có đường dẫn đặt lịch công khai riêng theo slug bạn chọn.
              </p>
              <VenueForm
                mode="create"
                submitLabel="Tạo cơ sở"
                onSubmitValues={handleCreateAdditionalVenue}
                onCancel={() => setIsCreatingVenue(false)}
              >
                <div className="pt-5 border-t border-[#E2E8F0]">
                  <OpeningHoursEditor
                    rows={newVenueHours}
                    onChange={rows => {
                      setNewVenueHours(rows);
                      if (newVenueHoursError) setNewVenueHoursError(null);
                    }}
                    errorMessage={newVenueHoursError}
                  />
                </div>
              </VenueForm>
            </div>
          ) : selectedVenue ? (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#0F172A]">
                    {selectedVenue.name}
                  </h2>
                  <p className="mt-1 text-[13px] text-[#475569]">
                    Đường dẫn đặt lịch:{' '}
                    <code className="rounded-lg font-bold text-[#1E7EB0] bg-[#EAF6FC] px-2 py-0.5">
                      /{selectedVenue.slug}
                    </code>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/${selectedVenue.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-[36px] items-center justify-center rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3.5 text-[12.5px] font-bold text-[#1E7EB0] transition-colors"
                  >
                    Mở trang đặt lịch ↗
                  </Link>

                  {isOwner &&
                    (confirmDeleteId === selectedVenue.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDeleteVenue(selectedVenue.id)}
                          disabled={isDeleting}
                          className="h-[36px] rounded-xl px-3.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12.5px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-[36px] rounded-xl px-3.5 bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[12.5px] font-semibold transition-colors cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedVenue.id)}
                        className="h-[36px] rounded-xl px-3.5 bg-white text-[#B91C1C] border border-[#FECACA] text-[12.5px] font-semibold hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        Xóa cơ sở
                      </button>
                    ))}
                </div>
              </div>

              {/* Pill Tab Switcher */}
              {isOwner ? (
                <div
                  role="tablist"
                  aria-label="Cấu hình và vận hành cơ sở"
                  className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-1 mt-5 mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'schedule'}
                    onClick={() => setActiveTab('schedule')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'schedule'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Lịch hôm nay
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'customer-flags'}
                    onClick={() => setActiveTab('customer-flags')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'customer-flags'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Khách lưu ý
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'info'}
                    onClick={() => setActiveTab('info')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'info'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Thông tin cơ sở
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'hours'}
                    onClick={() => setActiveTab('hours')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'hours'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Giờ mở cửa 7 ngày ({selectedVenue.openingHours.length}/7)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'resources'}
                    onClick={() => setActiveTab('resources')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'resources'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Sân / Phòng
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'pricing-policy'}
                    onClick={() => setActiveTab('pricing-policy')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'pricing-policy'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Giá &amp; Chính sách
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'payment'}
                    onClick={() => setActiveTab('payment')}
                    className={`inline-flex items-center gap-1.5 h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'payment'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>Ngân hàng &amp; VietQR</span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        selectedVenue.bankConfigured
                          ? activeTab === 'payment'
                            ? 'bg-white'
                            : 'bg-[#10B981]'
                          : activeTab === 'payment'
                            ? 'bg-[#FDE68A]'
                            : 'bg-[#F59E0B]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'images'}
                    onClick={() => setActiveTab('images')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'images'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Hình ảnh
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'staff'}
                    onClick={() => setActiveTab('staff')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'staff'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Nhân sự
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'reports'}
                    onClick={() => setActiveTab('reports')}
                    className={`inline-flex items-center gap-1.5 h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>Báo cáo</span>
                    {resourceUsage && !resourceUsage.hasReports && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                          activeTab === 'reports'
                            ? 'bg-white/20 text-white'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        PRO
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                <div
                  role="tablist"
                  aria-label="Vận hành tại quầy"
                  className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-1 mt-5 mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab !== 'customer-flags'}
                    onClick={() => setActiveTab('schedule')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab !== 'customer-flags'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Lịch hôm nay
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'customer-flags'}
                    onClick={() => setActiveTab('customer-flags')}
                    className={`h-[38px] rounded-lg px-4 text-[13px] font-bold transition-all cursor-pointer ${
                      activeTab === 'customer-flags'
                        ? 'bg-[#329DD2] text-white shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Khách lưu ý
                  </button>
                </div>
              )}

              {activeTab === 'customer-flags' ? (
                <CustomerFlagsPanel timezone={selectedVenue.timezone} />
              ) : !isOwner || activeTab === 'schedule' ? (
                <OperationsCalendarPanel
                  key={selectedVenue.id}
                  venueId={selectedVenue.id}
                  timezone={selectedVenue.timezone}
                />
              ) : activeTab === 'info' ? (
                <VenueForm
                  mode="edit"
                  initialVenue={selectedVenue}
                  submitLabel="Lưu thông tin cơ sở"
                  onSubmitValues={handleUpdateVenue}
                  successMessage={venueSaveSuccess}
                />
              ) : activeTab === 'hours' ? (
                <OpeningHoursEditor
                  rows={hoursRows}
                  onChange={nextRows => {
                    setHoursRows(nextRows);
                    if (hoursError) setHoursError(null);
                    if (hoursSuccess) setHoursSuccess(null);
                  }}
                  onSave={handleSaveOpeningHours}
                  isSaving={isSavingHours}
                  errorMessage={hoursError}
                  successMessage={hoursSuccess}
                  showSaveButton
                />
              ) : activeTab === 'resources' ? (
                <VenueResourcesPanel
                  venueId={selectedVenue.id}
                  onUsageUpdated={setResourceUsage}
                />
              ) : activeTab === 'pricing-policy' ? (
                <VenuePricingPolicyPanel
                  key={selectedVenue.id}
                  venueId={selectedVenue.id}
                />
              ) : activeTab === 'images' ? (
                <VenueImagesPanel
                  key={selectedVenue.id}
                  venueId={selectedVenue.id}
                />
              ) : activeTab === 'staff' ? (
                <StaffManagementPanel timezone={selectedVenue.timezone} />
              ) : activeTab === 'reports' ? (
                <VenueReportsPanel
                  key={selectedVenue.id}
                  venueId={selectedVenue.id}
                  venueName={selectedVenue.name}
                  totalVenueCount={venues.length}
                />
              ) : (
                <VenueBankAccountPanel
                  key={selectedVenue.id}
                  venueId={selectedVenue.id}
                  onUpdated={handleBankAccountUpdated}
                />
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
