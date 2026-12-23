'use client';

import { ResourceResponse, ResourceTypeResponse } from '../types';
import {
  formatAttributeBadges,
  RESOURCE_CATEGORY_LABELS,
} from '../utils/attributeSchemaHelpers';

interface ResourceCardItemProps {
  resource: ResourceResponse;
  resourceType?: ResourceTypeResponse;
  isConfirmingDelete: boolean;
  isBusy: boolean;
  onEdit: (resource: ResourceResponse) => void;
  onToggleActive: (resource: ResourceResponse) => void;
  onRequestDelete: (resourceId: string) => void;
  onConfirmDelete: (resourceId: string) => void;
  onCancelDelete: () => void;
}

export function ResourceCardItem({
  resource,
  resourceType,
  isConfirmingDelete,
  isBusy,
  onEdit,
  onToggleActive,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: ResourceCardItemProps) {
  const attributeBadges = formatAttributeBadges(
    resource.attributes,
    resourceType?.attributeSchema,
  );

  return (
    <li className="rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-5 transition-all hover:border-[#329DD2]/45 hover:shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-[16px] font-extrabold text-[#0F172A]">
              {resource.name}
            </h4>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                resource.active
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#F1F5F9] text-[#64748B]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  resource.active ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              {resource.active ? 'Đang mở' : 'Tạm ẩn'}
            </span>
            {resource.resourceTypeName && (
              <span className="inline-flex items-center rounded-full bg-[#EAF6FC] px-2.5 py-0.5 text-[11.5px] font-bold text-[#1E7EB0]">
                {resource.resourceTypeName}
                {resource.slotMinutes ? ` · ${resource.slotMinutes}p/ca` : ''}
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#64748B]">
            {resource.resourceTypeCategory && (
              <span>
                Nhóm: {RESOURCE_CATEGORY_LABELS[resource.resourceTypeCategory]}
              </span>
            )}
            {resource.capacity != null && (
              <span>Sức chứa: {resource.capacity} người</span>
            )}
            <span>Thứ tự: #{resource.sortOrder}</span>
          </div>

          {resource.description && (
            <p className="mt-2 text-[13.5px] text-[#475569] leading-relaxed">
              {resource.description}
            </p>
          )}

          {attributeBadges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {attributeBadges.map(badge => (
                <span
                  key={badge}
                  className="inline-flex items-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 text-[11.5px] font-semibold text-[#475569]"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isConfirmingDelete ? (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onConfirmDelete(resource.id)}
                className="h-[34px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 text-[12px] font-bold text-white cursor-pointer disabled:opacity-60"
              >
                {isBusy ? 'Đang xóa...' : 'Xác nhận xóa'}
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                className="h-[34px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-3 text-[12px] font-semibold text-[#475569] cursor-pointer"
              >
                Hủy
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onToggleActive(resource)}
                className="h-[34px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] px-3 text-[12px] font-semibold text-[#475569] transition-colors cursor-pointer disabled:opacity-60"
              >
                {resource.active ? 'Tạm ẩn' : 'Bật mở'}
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(resource)}
                className="h-[34px] rounded-xl border border-[#329DD2]/35 bg-[#EAF6FC] hover:bg-[#D9EFFA] px-3 text-[12px] font-bold text-[#1E7EB0] transition-colors cursor-pointer disabled:opacity-60"
              >
                Sửa
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRequestDelete(resource.id)}
                className="h-[34px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#B91C1C] transition-colors cursor-pointer disabled:opacity-60"
              >
                Xóa
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
