'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import { resourceApi, resourceTypeApi } from '../api/resourceApi';
import {
  CreateResourcePayload,
  ResourceResponse,
  ResourceTypeResponse,
  TenantResourceUsageResponse,
  UpdateResourcePayload,
} from '../types';
import { ResourceCardItem } from './ResourceCardItem';
import { ResourceForm } from './ResourceForm';

interface VenueResourcesPanelProps {
  venueId: string;
  onUsageUpdated?: (usage: TenantResourceUsageResponse) => void;
}

export function VenueResourcesPanel({
  venueId,
  onUsageUpdated,
}: VenueResourcesPanelProps) {
  const [resourceTypes, setResourceTypes] = useState<ResourceTypeResponse[]>([]);
  const [resources, setResources] = useState<ResourceResponse[]>([]);
  const [usage, setUsage] = useState<TenantResourceUsageResponse | null>(null);
  const [filterTypeId, setFilterTypeId] = useState<string>('ALL');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isCreating, setIsCreating] = useState(false);
  const [editingResource, setEditingResource] =
    useState<ResourceResponse | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyResourceId, setBusyResourceId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [typesRes, resourcesRes, usageRes] = await Promise.all([
        resourceTypeApi.listAvailable(),
        resourceApi.listByVenue(venueId),
        resourceApi.getUsage(),
      ]);
      setResourceTypes(typesRes);
      setResources(resourcesRes);
      setUsage(usageRes);
      onUsageUpdated?.(usageRes);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Không thể tải danh sách sân và phòng.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [onUsageUpdated, venueId]);

  useEffect(() => {
    setIsCreating(false);
    setEditingResource(null);
    setConfirmDeleteId(null);
    setActionError(null);
    setSuccessMessage(null);
    setFilterTypeId('ALL');
    loadData();
  }, [loadData, venueId]);

  const refreshUsage = async () => {
    try {
      const latestUsage = await resourceApi.getUsage();
      setUsage(latestUsage);
      onUsageUpdated?.(latestUsage);
    } catch {
      // Usage refresh failure should not mask successful CRUD action
    }
  };

  const typesById = useMemo(
    () => new Map(resourceTypes.map(type => [type.id, type])),
    [resourceTypes],
  );

  const filteredResources = useMemo(() => {
    if (filterTypeId === 'ALL') {
      return resources;
    }
    return resources.filter(r => r.resourceTypeId === filterTypeId);
  }, [filterTypeId, resources]);

  const handleCreate = async (payload: CreateResourcePayload) => {
    setActionError(null);
    setSuccessMessage(null);
    const created = await resourceApi.create(venueId, payload);
    setResources(prev =>
      [...prev, created].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
      ),
    );
    setIsCreating(false);
    setSuccessMessage(`Đã thêm "${created.name}" thành công.`);
    await refreshUsage();
  };

  const handleUpdate = async (payload: UpdateResourcePayload) => {
    if (!editingResource) return;
    setActionError(null);
    setSuccessMessage(null);
    const updated = await resourceApi.update(venueId, editingResource.id, payload);
    setResources(prev =>
      prev
        .map(item => (item.id === updated.id ? updated : item))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    );
    setEditingResource(null);
    setSuccessMessage(`Đã cập nhật "${updated.name}" thành công.`);
    await refreshUsage();
  };

  const handleToggleActive = async (resource: ResourceResponse) => {
    setBusyResourceId(resource.id);
    setActionError(null);
    setSuccessMessage(null);
    try {
      const updated = await resourceApi.update(venueId, resource.id, {
        resourceTypeId: resource.resourceTypeId,
        name: resource.name,
        description: resource.description ?? undefined,
        capacity: resource.capacity,
        attributes: resource.attributes,
        active: !resource.active,
        sortOrder: resource.sortOrder,
        version: resource.version,
      });
      setResources(prev =>
        prev.map(item => (item.id === updated.id ? updated : item)),
      );
      setSuccessMessage(
        updated.active
          ? `Đã bật mở "${updated.name}".`
          : `Đã tạm ẩn "${updated.name}".`,
      );
      await refreshUsage();
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : 'Không thể đổi trạng thái tài nguyên lúc này.',
      );
    } finally {
      setBusyResourceId(null);
    }
  };

  const handleConfirmDelete = async (resourceId: string) => {
    setBusyResourceId(resourceId);
    setActionError(null);
    setSuccessMessage(null);
    try {
      await resourceApi.remove(venueId, resourceId);
      setResources(prev => prev.filter(item => item.id !== resourceId));
      setConfirmDeleteId(null);
      setSuccessMessage('Đã xóa tài nguyên thành công.');
      await refreshUsage();
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : 'Không thể xóa tài nguyên lúc này.',
      );
    } finally {
      setBusyResourceId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3" role="status" aria-busy="true" aria-label="Đang tải danh sách sân và phòng">
        <div className="h-16 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
        <div className="h-28 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
        <div className="h-28 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5"
      >
        <p className="text-[14px] font-bold text-[#B91C1C]">{loadError}</p>
        <button
          type="button"
          onClick={loadData}
          className="mt-3 h-[38px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  const quotaPercent =
    usage && usage.maxResources
      ? Math.min(100, Math.round((usage.activeResources / usage.maxResources) * 100))
      : 0;
  const isAtQuotaLimit =
    usage !== null &&
    usage.maxResources !== null &&
    usage.activeResources >= usage.maxResources;

  return (
    <div className="space-y-5">
      {/* Quota & Action Header */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13.5px] font-extrabold text-[#0F172A]">
              Hạn mức tài nguyên đang mở
            </span>
            {usage && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                  isAtQuotaLimit
                    ? 'bg-[#FFFBEB] text-[#B45309]'
                    : 'bg-[#EAF6FC] text-[#1E7EB0]'
                }`}
              >
                {usage.maxResources == null
                  ? `${usage.activeResources} sân/phòng · Không giới hạn`
                  : `${usage.activeResources} / ${usage.maxResources} (Gói ${usage.planCode})`}
              </span>
            )}
          </div>

          {usage && usage.maxResources != null && (
            <div className="mt-2.5 max-w-[360px]">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full transition-all ${
                    isAtQuotaLimit ? 'bg-[#F59E0B]' : 'bg-[#329DD2]'
                  }`}
                  style={{ width: `${quotaPercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-[12px] text-[#64748B]">
                {isAtQuotaLimit
                  ? 'Đã dùng hết số sân/phòng mở của gói hiện tại. Bạn vẫn có thể thêm ở trạng thái Tạm ẩn.'
                  : `Còn ${usage.remainingResources} lượt sân/phòng đang mở có thể tạo thêm trên toàn tổ chức.`}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingResource(null);
            setIsCreating(true);
            setActionError(null);
            setSuccessMessage(null);
          }}
          disabled={resourceTypes.length === 0}
          className="inline-flex h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.2V12.8M3.2 8H12.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>Thêm sân / phòng</span>
        </button>
      </div>

      {actionError && (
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
          <span>{actionError}</span>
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

      {isCreating && (
        <ResourceForm
          mode="create"
          resourceTypes={resourceTypes}
          usage={usage}
          onCreate={handleCreate}
          onCancel={() => setIsCreating(false)}
        />
      )}

      {editingResource && (
        <ResourceForm
          key={editingResource.id}
          mode="edit"
          resourceTypes={resourceTypes}
          initialResource={editingResource}
          usage={usage}
          onUpdate={handleUpdate}
          onCancel={() => setEditingResource(null)}
        />
      )}

      {/* Filter Pills */}
      {resources.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterTypeId('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-bold border transition-colors cursor-pointer ${
              filterTypeId === 'ALL'
                ? 'bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0]'
                : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            Tất cả ({resources.length})
          </button>
          {resourceTypes
            .filter(type => resources.some(r => r.resourceTypeId === type.id))
            .map(type => {
              const count = resources.filter(
                r => r.resourceTypeId === type.id,
              ).length;
              const isSelected = filterTypeId === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFilterTypeId(type.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-bold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EAF6FC] border-[#329DD2] text-[#1E7EB0]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                  }`}
                >
                  {type.name} ({count})
                </button>
              );
            })}
        </div>
      )}

      {/* Resource List or Empty State */}
      {filteredResources.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center"
        >
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF6FC] text-[#1E7EB0]">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="16" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M11 4V18M3 11H19" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </div>
          <h4 className="mt-3.5 text-[16px] font-extrabold text-[#0F172A]">
            Chưa có sân hoặc phòng nào
          </h4>
          <p className="mt-1 text-[13.5px] text-[#475569] max-w-[380px] mx-auto">
            Thêm từng sân thể thao hoặc phòng học nhóm để sẵn sàng thiết lập bảng giá và mở nhận đặt lịch.
          </p>
          {!isCreating && resourceTypes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setEditingResource(null);
                setIsCreating(true);
              }}
              className="mt-4 inline-flex h-[42px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white cursor-pointer"
            >
              + Thêm sân / phòng đầu tiên
            </button>
          )}
        </div>
      ) : (
        <ul role="list" className="space-y-3">
          {filteredResources.map(resource => (
            <ResourceCardItem
              key={resource.id}
              resource={resource}
              resourceType={typesById.get(resource.resourceTypeId)}
              isConfirmingDelete={confirmDeleteId === resource.id}
              isBusy={busyResourceId === resource.id}
              onEdit={target => {
                setIsCreating(false);
                setEditingResource(target);
                setActionError(null);
                setSuccessMessage(null);
              }}
              onToggleActive={handleToggleActive}
              onRequestDelete={id => setConfirmDeleteId(id)}
              onConfirmDelete={handleConfirmDelete}
              onCancelDelete={() => setConfirmDeleteId(null)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
