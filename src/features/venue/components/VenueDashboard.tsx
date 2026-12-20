'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/api/Fetcher';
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

type EditorTab = 'info' | 'hours';

export function VenueDashboard() {
  const user = useUserStore(state => state.user);

  const [tenant, setTenant] = useState<TenantResponse | null>(null);
  const [venues, setVenues] = useState<VenueResponse[]>([]);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('info');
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
        const fetchedVenues = await venueApi.listMyVenues();
        setVenues(fetchedVenues);
        const firstVenue = fetchedVenues[0] ?? null;
        setSelectedVenueId(firstVenue?.id ?? null);
        if (firstVenue) {
          setHoursRows(openingHoursToRows(firstVenue.openingHours));
        }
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
      <div className="max-w-[1160px] mx-auto px-5 sm:px-6 py-10 space-y-4">
        <div
          role="status"
          aria-busy="true"
          className="h-24 bg-white border-2 border-[#14213D] animate-pulse"
        />
        <div className="h-80 bg-white border-2 border-[#14213D] animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[760px] mx-auto px-5 sm:px-6 py-10">
        <div
          role="alert"
          className="bg-white border-2 border-[#B42318] shadow-[6px_6px_0_#14213D] p-6"
        >
          <h1 className="text-[18px] font-extrabold text-[#B42318]">
            Không thể tải trang quản lý cơ sở
          </h1>
          <p className="mt-2 text-[14px] text-[#4F5F75]">{loadError}</p>
          <button
            type="button"
            onClick={loadWorkspace}
            className="mt-4 h-[42px] px-5 bg-[#2446D8] text-white border-2 border-[#14213D] font-bold text-[14px] cursor-pointer"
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

  if (!isOwner) {
    return (
      <div className="max-w-[960px] mx-auto px-5 sm:px-6 py-10">
        <div className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-6 sm:p-8">
          <h1 className="text-[24px] font-extrabold text-[#14213D]">
            Bảng quản lý cơ sở
          </h1>
          <p className="mt-2 text-[14px] text-[#4F5F75]">
            {tenant
              ? `Đang thuộc tổ chức ${tenant.name} (gói ${tenant.planName}). Chỉ tài khoản Chủ cơ sở (OWNER) mới được cấu hình thông tin cơ sở và giờ mở cửa.`
              : 'Tài khoản hiện chưa gắn với tổ chức nào.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-6 py-8 space-y-6">
      <section className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-[#14213D] bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#2446D8]">
              Gói {tenant?.planName ?? 'Miễn phí'}
            </span>
            <span className="text-[12px] font-semibold text-[#4F5F75]">
              {venues.length} cơ sở đang quản lý
            </span>
          </div>
          <h1 className="mt-2 text-[22px] sm:text-[26px] font-extrabold text-[#14213D]">
            {tenant?.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsCreatingVenue(true);
            setNewVenueHours(buildDefaultScheduleRows());
            setNewVenueHoursError(null);
            setVenueSaveSuccess(null);
          }}
          className="h-[44px] px-5 bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold cursor-pointer"
        >
          + Thêm cơ sở mới
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
        <aside
          aria-label="Danh sách cơ sở"
          className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-4 space-y-2.5"
        >
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-[#4F5F75] px-1">
            Cơ sở của bạn
          </h2>
          <ul role="list" className="space-y-2">
            {venues.map(venue => {
              const isSelected = !isCreatingVenue && venue.id === selectedVenue?.id;
              return (
                <li key={venue.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectVenue(venue)}
                    className={`w-full text-left border-2 p-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#14213D] bg-[#EEF2FF] shadow-[3px_3px_0_#14213D]'
                        : 'border-[#CBD5E1] bg-white hover:border-[#14213D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[14px] text-[#14213D] truncate">
                        {venue.name}
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-bold px-2 py-0.5 border border-[#14213D] ${
                          venue.status === 'ACTIVE'
                            ? 'bg-[#E8F7EE] text-[#0F5132]'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {venue.status === 'ACTIVE' ? 'Mở' : 'Ẩn'}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-[#2446D8] truncate">
                      /{venue.slug}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#4F5F75] truncate">
                      {venue.address}, {venue.city}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-5 sm:p-7">
          {isCreatingVenue ? (
            <div>
              <h2 className="text-[20px] font-extrabold text-[#14213D] mb-1">
                Thêm cơ sở mới
              </h2>
              <p className="text-[13px] text-[#4F5F75] mb-5">
                Cơ sở mới sẽ có đường dẫn đặt lịch công khai riêng theo slug bạn chọn.
              </p>
              <VenueForm
                mode="create"
                submitLabel="Tạo cơ sở"
                onSubmitValues={handleCreateAdditionalVenue}
                onCancel={() => setIsCreatingVenue(false)}
              >
                <div className="pt-4 border-t border-[#CBD5E1]">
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
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#CBD5E1]">
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#14213D]">
                    {selectedVenue.name}
                  </h2>
                  <p className="mt-1 text-[13px] text-[#4F5F75]">
                    Đường dẫn đặt lịch:{' '}
                    <code className="font-bold text-[#2446D8] bg-[#EEF2FF] px-1.5 py-0.5">
                      /{selectedVenue.slug}
                    </code>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {confirmDeleteId === selectedVenue.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDeleteVenue(selectedVenue.id)}
                        disabled={isDeleting}
                        className="h-[36px] px-3 bg-[#B42318] text-white border-2 border-[#14213D] text-[12px] font-bold cursor-pointer disabled:opacity-60"
                      >
                        {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-[36px] px-3 bg-white text-[#14213D] border-2 border-[#14213D] text-[12px] font-bold cursor-pointer"
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedVenue.id)}
                      className="h-[36px] px-3 bg-white text-[#B42318] border-2 border-[#B42318] text-[12px] font-bold hover:bg-[#FEF3F2] cursor-pointer"
                    >
                      Xóa cơ sở
                    </button>
                  )}
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Cấu hình cơ sở"
                className="flex gap-2 mt-5 mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'info'}
                  onClick={() => setActiveTab('info')}
                  className={`h-[40px] px-4 border-2 border-[#14213D] text-[13px] font-bold cursor-pointer ${
                    activeTab === 'info'
                      ? 'bg-[#14213D] text-white'
                      : 'bg-white text-[#14213D] hover:bg-[#EEF2F6]'
                  }`}
                >
                  Thông tin cơ sở
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'hours'}
                  onClick={() => setActiveTab('hours')}
                  className={`h-[40px] px-4 border-2 border-[#14213D] text-[13px] font-bold cursor-pointer ${
                    activeTab === 'hours'
                      ? 'bg-[#14213D] text-white'
                      : 'bg-white text-[#14213D] hover:bg-[#EEF2F6]'
                  }`}
                >
                  Giờ mở cửa 7 ngày ({selectedVenue.openingHours.length}/7)
                </button>
              </div>

              {activeTab === 'info' ? (
                <VenueForm
                  mode="edit"
                  initialVenue={selectedVenue}
                  submitLabel="Lưu thông tin cơ sở"
                  onSubmitValues={handleUpdateVenue}
                  successMessage={venueSaveSuccess}
                />
              ) : (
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
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
