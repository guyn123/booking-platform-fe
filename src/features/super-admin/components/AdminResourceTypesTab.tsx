'use client';

import { FormEvent, useState } from 'react';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { superAdminApi } from '../api/adminApi';
import { AdminResourceTypeItem, ResourceCategory } from '../types';

interface AdminResourceTypesTabProps {
  resourceTypes: AdminResourceTypeItem[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
}

const SLOT_OPTIONS = [15, 30, 45, 60, 90, 120] as const;

interface ResourceTypeFormState {
  mode: 'create' | 'edit';
  id?: string;
  code: string;
  name: string;
  category: ResourceCategory;
  icon: string;
  slotMinutes: number;
  policyKey: string;
  sortOrder: string;
  active: boolean;
  attributeSchemaJson: string;
  filterSchemaJson: string;
}

function makeCreateForm(): ResourceTypeFormState {
  return {
    mode: 'create',
    code: '',
    name: '',
    category: 'THE_THAO',
    icon: '',
    slotMinutes: 60,
    policyKey: 'DEFAULT',
    sortOrder: '0',
    active: true,
    attributeSchemaJson: '[]',
    filterSchemaJson: '[]',
  };
}

export function AdminResourceTypesTab({
  resourceTypes,
  isLoading,
  onRefresh,
}: AdminResourceTypesTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | ''>(
    '',
  );
  const [formState, setFormState] = useState<ResourceTypeFormState | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleItems = resourceTypes.filter(
    rt => !categoryFilter || rt.category === categoryFilter,
  );

  const openEdit = (item: AdminResourceTypeItem) => {
    setErrorMsg(null);
    setFormState({
      mode: 'edit',
      id: item.id,
      code: item.code,
      name: item.name,
      category: item.category,
      icon: item.icon ?? '',
      slotMinutes: item.slotMinutes,
      policyKey: item.policyKey || 'DEFAULT',
      sortOrder: String(item.sortOrder),
      active: item.active,
      attributeSchemaJson: JSON.stringify(item.attributeSchema ?? [], null, 2),
      filterSchemaJson: JSON.stringify(item.filterSchema ?? [], null, 2),
    });
  };

  const parseJsonArray = (
    raw: string,
    label: string,
  ): Record<string, unknown>[] => {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    const parsed: unknown = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) {
      throw new Error(`${label} phải là mảng JSON hợp lệ (ví dụ: []).`);
    }
    return parsed as Record<string, unknown>[];
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!formState) return;
    setErrorMsg(null);

    let attributeSchema: Record<string, unknown>[];
    let filterSchema: Record<string, unknown>[];
    try {
      attributeSchema = parseJsonArray(
        formState.attributeSchemaJson,
        'attribute_schema',
      );
      filterSchema = parseJsonArray(
        formState.filterSchemaJson,
        'filter_schema',
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Định dạng JSON schema không hợp lệ.',
      );
      return;
    }

    const payload = {
      code: formState.code.trim().toUpperCase(),
      name: formState.name.trim(),
      category: formState.category,
      icon: formState.icon.trim() || null,
      slotMinutes: formState.slotMinutes,
      attributeSchema,
      filterSchema,
      policyKey: formState.policyKey.trim() || 'DEFAULT',
      sortOrder: Number.parseInt(formState.sortOrder, 10) || 0,
      active: formState.active,
    };

    setSubmitting(true);
    try {
      if (formState.mode === 'create') {
        await superAdminApi.createResourceType(payload);
        setFeedback(`Đã tạo loại tài nguyên hệ thống ${payload.code}.`);
      } else if (formState.id) {
        await superAdminApi.updateResourceType(formState.id, payload);
        setFeedback(`Đã cập nhật loại tài nguyên ${payload.name}.`);
      }
      setFormState(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể lưu loại tài nguyên hệ thống.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: AdminResourceTypeItem) => {
    if (
      !window.confirm(
        `Xóa loại tài nguyên hệ thống "${item.name}" (${item.code})? Thao tác này không thể hoàn tác.`,
      )
    ) {
      return;
    }
    setDeletingId(item.id);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await superAdminApi.deleteResourceType(item.id);
      setFeedback(`Đã xóa loại tài nguyên ${item.name}.`);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể xóa loại tài nguyên này.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section aria-labelledby="admin-rt-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="admin-rt-heading"
            className="text-[18px] font-extrabold text-[#0F172A]"
          >
            Loại tài nguyên chuẩn hệ thống
          </h2>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Danh mục sân/phòng dùng chung cho toàn bộ cơ sở (
            <code className="text-[12px] bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              tenant_id IS NULL
            </code>
            ), bao gồm khung giờ chuẩn và JSONB schema bộ lọc.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={e =>
              setCategoryFilter(e.target.value as ResourceCategory | '')
            }
            className="h-[40px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13.5px] font-semibold text-[#334155]"
          >
            <option value="">Tất cả danh mục</option>
            <option value="THE_THAO">Thể thao (THE_THAO)</option>
            <option value="HOC_TAP">Học tập (HOC_TAP)</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setFormState(makeCreateForm());
            }}
            className="inline-flex h-[40px] shrink-0 items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer"
          >
            + Thêm loại mới
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-[13.5px] font-medium text-[#047857]"
        >
          {feedback}
        </div>
      )}

      {errorMsg && !formState && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-[13.5px] font-medium text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3" role="status">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="h-12 rounded-xl bg-[#F1F5F9] animate-pulse"
              />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[15px] font-bold text-[#0F172A]">
              Không có loại tài nguyên hệ thống phù hợp
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Loại tài nguyên</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Khung chuẩn</th>
                  <th className="py-3 px-4">Schema động</th>
                  <th className="py-3 px-4 text-right">Đang dùng</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13.5px]">
                {visibleItems.map(item => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#0F172A]">{item.name}</p>
                      <p className="text-[12px] text-[#64748B] font-mono">
                        {item.code} · Thứ tự: {item.sortOrder}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={clsx(
                          'inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-bold',
                          item.category === 'THE_THAO'
                            ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                            : 'bg-[#FFFBEB] text-[#B45309]',
                        )}
                      >
                        {item.category === 'THE_THAO' ? 'Thể thao' : 'Học tập'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#334155] tabular-nums">
                      {item.slotMinutes} phút
                    </td>
                    <td className="py-3.5 px-4 text-[12.5px] text-[#475569]">
                      <span>{item.attributeSchema.length} thuộc tính</span>
                      <span className="mx-1.5 text-[#CBD5E1]">·</span>
                      <span>{item.filterSchema.length} bộ lọc</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#0F172A] tabular-nums">
                      {item.usageCount} sân/phòng
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={clsx(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold',
                          item.active
                            ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                            : 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]',
                        )}
                      >
                        {item.active ? 'Kích hoạt' : 'Tạm ẩn'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-2.5 py-1 text-[12.5px] font-semibold text-[#334155] cursor-pointer"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={item.usageCount > 0 || deletingId === item.id}
                          title={
                            item.usageCount > 0
                              ? 'Đang có sân/phòng sử dụng nên không thể xóa'
                              : 'Xóa loại tài nguyên hệ thống'
                          }
                          onClick={() => handleDelete(item)}
                          className="rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-2.5 py-1 text-[12.5px] font-semibold text-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {deletingId === item.id ? '...' : 'Xóa'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-[640px] max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3
                id="rt-modal-title"
                className="text-[16px] font-extrabold text-[#0F172A]"
              >
                {formState.mode === 'create'
                  ? 'Thêm loại tài nguyên hệ thống'
                  : `Cập nhật ${formState.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4 overflow-y-auto"
            >
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="rt-code"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Mã chuẩn (UPPER_SNAKE)
                  </label>
                  <input
                    id="rt-code"
                    type="text"
                    required
                    value={formState.code}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="VD: PICKLEBALL, STUDY_ROOM"
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] font-mono text-[#0F172A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rt-name"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Tên hiển thị
                  </label>
                  <input
                    id="rt-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={e =>
                      setFormState({ ...formState, name: e.target.value })
                    }
                    placeholder="VD: Sân Pickleball"
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="rt-category"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Danh mục
                  </label>
                  <select
                    id="rt-category"
                    value={formState.category}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        category: e.target.value as ResourceCategory,
                      })
                    }
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] bg-white"
                  >
                    <option value="THE_THAO">Thể thao</option>
                    <option value="HOC_TAP">Học tập</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rt-slot"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Khung giờ chuẩn
                  </label>
                  <select
                    id="rt-slot"
                    value={formState.slotMinutes}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        slotMinutes: Number(e.target.value),
                      })
                    }
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] bg-white"
                  >
                    {SLOT_OPTIONS.map(m => (
                      <option key={m} value={m}>
                        {m} phút
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rt-order"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Thứ tự hiển thị
                  </label>
                  <input
                    id="rt-order"
                    type="number"
                    value={formState.sortOrder}
                    onChange={e =>
                      setFormState({ ...formState, sortOrder: e.target.value })
                    }
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="rt-icon"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Biểu tượng (tùy chọn)
                  </label>
                  <input
                    id="rt-icon"
                    type="text"
                    value={formState.icon}
                    onChange={e =>
                      setFormState({ ...formState, icon: e.target.value })
                    }
                    placeholder="VD: badminton, football, study"
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2.5 text-[13.5px] font-semibold text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.active}
                      onChange={e =>
                        setFormState({ ...formState, active: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-[#CBD5E1] accent-[#329DD2]"
                    />
                    Kích hoạt cho chủ cơ sở lựa chọn
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rt-attr-schema"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Cấu trúc thuộc tính động (
                  <code className="text-[12px] bg-[#F1F5F9] px-1 py-0.5 rounded">
                    attribute_schema
                  </code>{' '}
                  — JSON mảng)
                </label>
                <textarea
                  id="rt-attr-schema"
                  rows={4}
                  value={formState.attributeSchemaJson}
                  onChange={e =>
                    setFormState({
                      ...formState,
                      attributeSchemaJson: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] p-3 text-[12.5px] font-mono text-[#0F172A]"
                />
              </div>

              <div>
                <label
                  htmlFor="rt-filter-schema"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Cấu trúc bộ lọc tìm kiếm (
                  <code className="text-[12px] bg-[#F1F5F9] px-1 py-0.5 rounded">
                    filter_schema
                  </code>{' '}
                  — JSON mảng)
                </label>
                <textarea
                  id="rt-filter-schema"
                  rows={3}
                  value={formState.filterSchemaJson}
                  onChange={e =>
                    setFormState({
                      ...formState,
                      filterSchemaJson: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] p-3 text-[12.5px] font-mono text-[#0F172A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setFormState(null)}
                  className="h-[40px] rounded-xl border border-[#E2E8F0] px-4 text-[13.5px] font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu loại tài nguyên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
