'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { ROLE_LABELS } from '@/features/auth/utils/roleRouting';
import { useTokenStore } from '@/stores/tokenStore';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { superAdminApi } from '../api/adminApi';
import {
  AdminPageResponse,
  AdminPlanItem,
  AdminTenantDetail,
  AdminTenantSummary,
  TenantStatus,
} from '../types';
import {
  formatAdminDate,
  formatAdminDateTime,
  getAuditActionLabel,
  TENANT_STATUS_META,
} from '../utils/adminFormatters';

interface AdminTenantsTabProps {
  plans: AdminPlanItem[];
  onDataMutated: () => Promise<void>;
}

const PAGE_SIZE = 15;

export function AdminTenantsTab({
  plans,
  onDataMutated,
}: AdminTenantsTabProps) {
  const accessToken = useTokenStore(state => state.accessToken);
  const userRole = useUserStore(state => state.user?.role);
  const isSuperAdminReady =
    Boolean(accessToken) && userRole === EAccountRole.SUPER_ADMIN;

  const [statusFilter, setStatusFilter] = useState<TenantStatus | ''>('');
  const [planFilter, setPlanFilter] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const [page, setPage] = useState<number>(0);

  const [data, setData] =
    useState<AdminPageResponse<AdminTenantSummary> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Status modal
  const [statusTarget, setStatusTarget] = useState<AdminTenantSummary | null>(
    null,
  );
  const [nextStatus, setNextStatus] = useState<TenantStatus>('SUSPENDED');
  const [suspendReason, setSuspendReason] = useState<string>('');
  const [submittingStatus, setSubmittingStatus] = useState<boolean>(false);

  // Plan modal
  const [planTarget, setPlanTarget] = useState<AdminTenantSummary | null>(null);
  const [nextPlanCode, setNextPlanCode] = useState<string>('FREE');
  const [nextPlanExpiryDate, setNextPlanExpiryDate] = useState<string>('');
  const [submittingPlan, setSubmittingPlan] = useState<boolean>(false);

  // Detail modal
  const [detailData, setDetailData] = useState<AdminTenantDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  const [modalError, setModalError] = useState<string | null>(null);

  const fetchTenants = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await superAdminApi.listTenants({
        status: statusFilter,
        planCode: planFilter || undefined,
        q: appliedQuery || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(res);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải danh sách tổ chức.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, planFilter, appliedQuery, page]);

  useEffect(() => {
    if (!isSuperAdminReady) {
      return;
    }
    void fetchTenants();
  }, [isSuperAdminReady, fetchTenants]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setAppliedQuery(searchInput.trim());
  };

  const openStatusModal = (tenant: AdminTenantSummary) => {
    setModalError(null);
    setStatusTarget(tenant);
    setNextStatus(tenant.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED');
    setSuspendReason(tenant.suspendedReason ?? '');
  };

  const handleStatusSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    setModalError(null);

    if (nextStatus === 'SUSPENDED' && !suspendReason.trim()) {
      setModalError('Vui lòng nhập lý do tạm ngưng tổ chức.');
      return;
    }

    setSubmittingStatus(true);
    try {
      await superAdminApi.updateTenantStatus(statusTarget.id, {
        status: nextStatus,
        suspendedReason:
          nextStatus === 'ACTIVE' ? null : suspendReason.trim() || null,
      });
      setFeedback(
        `Đã chuyển tổ chức "${statusTarget.name}" sang trạng thái ${TENANT_STATUS_META[nextStatus].label}.`,
      );
      setStatusTarget(null);
      await Promise.all([fetchTenants(), onDataMutated()]);
    } catch (err) {
      setModalError(
        err instanceof ApiError
          ? err.message
          : 'Không thể cập nhật trạng thái tổ chức.',
      );
    } finally {
      setSubmittingStatus(false);
    }
  };

  const openPlanModal = (tenant: AdminTenantSummary) => {
    setModalError(null);
    setPlanTarget(tenant);
    setNextPlanCode(tenant.planCode);
    setNextPlanExpiryDate(
      tenant.planExpiresAt ? tenant.planExpiresAt.slice(0, 10) : '',
    );
  };

  const handlePlanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!planTarget) return;
    setModalError(null);
    setSubmittingPlan(true);
    try {
      const expiresAtIso = nextPlanExpiryDate.trim()
        ? `${nextPlanExpiryDate.trim()}T16:59:59Z`
        : null;
      await superAdminApi.updateTenantPlan(planTarget.id, {
        planCode: nextPlanCode,
        planExpiresAt: expiresAtIso,
      });
      setFeedback(
        `Đã gán gói ${nextPlanCode} cho tổ chức "${planTarget.name}".`,
      );
      setPlanTarget(null);
      await Promise.all([fetchTenants(), onDataMutated()]);
    } catch (err) {
      setModalError(
        err instanceof ApiError
          ? err.message
          : 'Không thể cập nhật gói dịch vụ.',
      );
    } finally {
      setSubmittingPlan(false);
    }
  };

  const openDetailModal = async (tenantId: string) => {
    setLoadingDetail(true);
    setDetailData(null);
    try {
      const detail = await superAdminApi.getTenantDetail(tenantId);
      setDetailData(detail);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải chi tiết tổ chức.',
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const items = data?.items ?? [];

  return (
    <section aria-labelledby="admin-tenants-heading" className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2
            id="admin-tenants-heading"
            className="text-[18px] font-extrabold text-[#0F172A]"
          >
            Quản trị tổ chức (Tenants)
          </h2>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Theo dõi mức sử dụng tài nguyên thực tế từ{' '}
            <code className="text-[12px] bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              v_tenant_resource_usage
            </code>
            , nâng cấp gói cước và duyệt/tạm ngưng tổ chức.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="search"
            aria-label="Tìm theo tên tổ chức, chủ cơ sở hoặc email"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Tìm tổ chức, email, SĐT..."
            className="h-[40px] w-full sm:w-[230px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13.5px] text-[#0F172A]"
          />

          <select
            aria-label="Lọc theo trạng thái tổ chức"
            value={statusFilter}
            onChange={e => {
              setPage(0);
              setStatusFilter(e.target.value as TenantStatus | '');
            }}
            className="h-[40px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13.5px] font-semibold text-[#334155]"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="PENDING">Chờ duyệt</option>
            <option value="SUSPENDED">Tạm ngưng</option>
          </select>

          <select
            aria-label="Lọc theo gói dịch vụ"
            value={planFilter}
            onChange={e => {
              setPage(0);
              setPlanFilter(e.target.value);
            }}
            className="h-[40px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13.5px] font-semibold text-[#334155]"
          >
            <option value="">Tất cả gói</option>
            {plans.map(p => (
              <option key={p.code} value={p.code}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-[40px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-4 text-[13.5px] font-bold text-white cursor-pointer"
          >
            Lọc
          </button>
        </form>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-[13.5px] font-medium text-[#047857] flex items-center justify-between gap-3"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[12px] font-bold underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {errorMsg && (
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
                className="h-14 rounded-xl bg-[#F1F5F9] animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[15px] font-bold text-[#0F172A]">
              Không tìm thấy tổ chức phù hợp
            </p>
            <p className="text-[13.5px] text-[#64748B] mt-1">
              Thử thay đổi bộ lọc trạng thái, gói dịch vụ hoặc từ khóa tìm kiếm.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Tổ chức & Chủ sở hữu</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4">Gói dịch vụ</th>
                  <th className="py-3 px-4">Hạn mức sân/phòng</th>
                  <th className="py-3 px-4 text-right">Cơ sở / NV</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13.5px]">
                {items.map(tenant => {
                  const statusMeta = TENANT_STATUS_META[tenant.status];
                  const usagePct =
                    tenant.maxResources && tenant.maxResources > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (tenant.activeResources / tenant.maxResources) *
                              100,
                          ),
                        )
                      : 0;
                  return (
                    <tr key={tenant.id} className="hover:bg-[#F8FAFC]/80">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#0F172A]">
                          {tenant.name}
                        </p>
                        <p className="text-[12.5px] text-[#475569] mt-0.5">
                          {tenant.ownerName ?? 'Chưa có chủ sở hữu'}
                          {tenant.ownerEmail ? ` · ${tenant.ownerEmail}` : ''}
                        </p>
                        {tenant.suspendedReason && (
                          <p className="text-[12px] text-[#B91C1C] mt-1">
                            Lý do: {tenant.suspendedReason}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={clsx(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold',
                            statusMeta.className,
                          )}
                        >
                          <span
                            className={clsx(
                              'h-1.5 w-1.5 rounded-full',
                              statusMeta.dotClassName,
                            )}
                          />
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex rounded-md bg-[#0F172A] px-2 py-0.5 text-[11px] font-extrabold text-white">
                            {tenant.planCode}
                          </span>
                          {tenant.hasReports && (
                            <span className="inline-flex rounded-md bg-[#EAF6FC] px-1.5 py-0.5 text-[11px] font-bold text-[#1E7EB0]">
                              Báo cáo
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#64748B] mt-0.5">
                          {tenant.planExpiresAt
                            ? `Hết hạn: ${formatAdminDate(tenant.planExpiresAt)}`
                            : 'Không thời hạn'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[160px]">
                        <div className="flex items-center justify-between text-[12.5px] font-bold text-[#0F172A] tabular-nums">
                          <span>
                            {tenant.activeResources} /{' '}
                            {tenant.maxResources === null
                              ? '∞'
                              : tenant.maxResources}
                          </span>
                          {tenant.maxResources !== null && (
                            <span className="text-[#64748B] font-semibold">
                              {usagePct}%
                            </span>
                          )}
                        </div>
                        {tenant.maxResources !== null && (
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                            <div
                              className={clsx(
                                'h-full rounded-full',
                                usagePct >= 90
                                  ? 'bg-[#EF4444]'
                                  : 'bg-[#329DD2]',
                              )}
                              style={{ width: `${usagePct}%` }}
                            />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[#334155] tabular-nums">
                        {tenant.venueCount} cơ sở · {tenant.staffCount} NV
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetailModal(tenant.id)}
                            className="rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-2.5 py-1 text-[12px] font-semibold text-[#334155] cursor-pointer"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={() => openPlanModal(tenant)}
                            className="rounded-lg border border-[#BAE6FD] bg-[#EAF6FC] hover:bg-[#D7EFFB] px-2.5 py-1 text-[12px] font-bold text-[#1E7EB0] cursor-pointer"
                          >
                            Đổi gói
                          </button>
                          <button
                            type="button"
                            onClick={() => openStatusModal(tenant)}
                            className={clsx(
                              'rounded-lg border px-2.5 py-1 text-[12px] font-bold cursor-pointer',
                              tenant.status === 'SUSPENDED'
                                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
                                : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]',
                            )}
                          >
                            {tenant.status === 'SUSPENDED'
                              ? 'Mở lại'
                              : 'Trạng thái'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-[13px] text-[#475569]">
            <span>
              Hiển thị trang <strong>{data.page + 1}</strong> /{' '}
              <strong>{data.totalPages}</strong> ({data.totalItems} tổ chức)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => setPage(p => Math.max(0, p - 1))}
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1 font-semibold disabled:opacity-45 cursor-pointer"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1 font-semibold disabled:opacity-45 cursor-pointer"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal đổi trạng thái Tenant */}
      {statusTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tenant-status-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-[480px] rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3
                id="tenant-status-modal-title"
                className="text-[16px] font-extrabold text-[#0F172A]"
              >
                Cập nhật trạng thái — {statusTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="p-6 space-y-4">
              {modalError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
                >
                  {modalError}
                </div>
              )}

              <div>
                <label
                  htmlFor="tenant-next-status"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Trạng thái mới
                </label>
                <select
                  id="tenant-next-status"
                  value={nextStatus}
                  onChange={e => setNextStatus(e.target.value as TenantStatus)}
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] bg-white"
                >
                  <option value="ACTIVE">Đang hoạt động (ACTIVE)</option>
                  <option value="PENDING">Chờ duyệt (PENDING)</option>
                  <option value="SUSPENDED">Tạm ngưng (SUSPENDED)</option>
                </select>
              </div>

              {nextStatus === 'SUSPENDED' && (
                <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12.5px] text-[#92400E]">
                  Khi chuyển sang <strong>Tạm ngưng</strong>, tất cả cơ sở công
                  khai của tổ chức sẽ tạm ẩn khỏi trang tìm kiếm và toàn bộ
                  phiên refresh token của nhân sự thuộc tổ chức sẽ bị thu hồi
                  ngay lập tức.
                </div>
              )}

              <div>
                <label
                  htmlFor="tenant-suspend-reason"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Lý do{' '}
                  {nextStatus === 'SUSPENDED' ? '(bắt buộc)' : '(tùy chọn)'}
                </label>
                <textarea
                  id="tenant-suspend-reason"
                  rows={3}
                  required={nextStatus === 'SUSPENDED'}
                  value={suspendReason}
                  onChange={e => setSuspendReason(e.target.value)}
                  placeholder="Nhập lý do tạm ngưng hoặc ghi chú duyệt..."
                  className="w-full rounded-xl border border-[#CBD5E1] p-3 text-[13.5px] text-[#0F172A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusTarget(null)}
                  className="h-[40px] rounded-xl border border-[#E2E8F0] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus}
                  className={clsx(
                    'h-[40px] rounded-xl px-5 text-[13.5px] font-bold text-white disabled:opacity-60 cursor-pointer',
                    nextStatus === 'SUSPENDED'
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                      : 'bg-[#329DD2] hover:bg-[#1E7EB0]',
                  )}
                >
                  {submittingStatus ? 'Đang cập nhật...' : 'Xác nhận'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal gán gói dịch vụ */}
      {planTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tenant-plan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3
                id="tenant-plan-modal-title"
                className="text-[16px] font-extrabold text-[#0F172A]"
              >
                Gán gói dịch vụ — {planTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setPlanTarget(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePlanSubmit} className="p-6 space-y-4">
              {modalError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
                >
                  {modalError}
                </div>
              )}

              <div>
                <label
                  htmlFor="tenant-plan-select"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Chọn gói áp dụng
                </label>
                <select
                  id="tenant-plan-select"
                  value={nextPlanCode}
                  onChange={e => setNextPlanCode(e.target.value)}
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] bg-white"
                >
                  {plans
                    .filter(p => p.active || p.code === planTarget.planCode)
                    .map(p => (
                      <option key={p.code} value={p.code}>
                        {p.code} — {p.name} (
                        {p.maxResources === null
                          ? 'Không giới hạn'
                          : `${p.maxResources} sân`}
                        {p.hasReports ? ', Có báo cáo' : ''})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tenant-plan-expiry"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Ngày hết hạn gói (để trống nếu không giới hạn thời gian)
                </label>
                <input
                  id="tenant-plan-expiry"
                  type="date"
                  value={nextPlanExpiryDate}
                  onChange={e => setNextPlanExpiryDate(e.target.value)}
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPlanTarget(null)}
                  className="h-[40px] rounded-xl border border-[#E2E8F0] px-4 text-[13.5px] font-semibold text-[#475569] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingPlan}
                  className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {submittingPlan ? 'Đang lưu...' : 'Áp dụng gói'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal chi tiết Tenant */}
      {(loadingDetail || detailData) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tenant-detail-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-[780px] max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3
                id="tenant-detail-modal-title"
                className="text-[16px] font-extrabold text-[#0F172A]"
              >
                {detailData
                  ? `Chi tiết tổ chức: ${detailData.summary.name}`
                  : 'Đang tải chi tiết tổ chức...'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setDetailData(null);
                  setLoadingDetail(false);
                }}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {loadingDetail || !detailData ? (
                <div className="space-y-3" role="status">
                  <div className="h-16 rounded-xl bg-[#F1F5F9] animate-pulse" />
                  <div className="h-32 rounded-xl bg-[#F1F5F9] animate-pulse" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                      <p className="text-[11.5px] text-[#64748B] font-semibold">
                        Gói hiện tại
                      </p>
                      <p className="text-[15px] font-extrabold text-[#0F172A] mt-0.5">
                        {detailData.summary.planCode}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                      <p className="text-[11.5px] text-[#64748B] font-semibold">
                        Tài nguyên dùng
                      </p>
                      <p className="text-[15px] font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                        {detailData.summary.activeResources} /{' '}
                        {detailData.summary.maxResources ?? '∞'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                      <p className="text-[11.5px] text-[#64748B] font-semibold">
                        Cơ sở
                      </p>
                      <p className="text-[15px] font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                        {detailData.venues.length}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3">
                      <p className="text-[11.5px] text-[#64748B] font-semibold">
                        Nhân sự
                      </p>
                      <p className="text-[15px] font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                        {detailData.members.length}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[14px] font-extrabold text-[#0F172A] mb-2">
                      Danh sách cơ sở ({detailData.venues.length})
                    </h4>
                    {detailData.venues.length === 0 ? (
                      <p className="text-[13px] text-[#64748B]">
                        Tổ chức chưa tạo cơ sở nào.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                        {detailData.venues.map(v => (
                          <li
                            key={v.id}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 text-[13px]"
                          >
                            <div>
                              <p className="font-bold text-[#0F172A]">
                                {v.name}
                              </p>
                              <p className="text-[12px] text-[#64748B]">
                                {v.district ? `${v.district}, ` : ''}
                                {v.city} · /{v.slug}
                              </p>
                            </div>
                            <Link
                              href={`/${v.slug}`}
                              target="_blank"
                              className="text-[12.5px] font-bold text-[#1E7EB0] hover:underline shrink-0"
                            >
                              Mở trang công khai ↗
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h4 className="text-[14px] font-extrabold text-[#0F172A] mb-2">
                      Thành viên ({detailData.members.length})
                    </h4>
                    <ul className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                      {detailData.members.map(m => (
                        <li
                          key={m.id}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 text-[13px]"
                        >
                          <div>
                            <p className="font-bold text-[#0F172A]">
                              {m.fullName}
                            </p>
                            <p className="text-[12px] text-[#64748B]">
                              {m.email}
                              {m.phone ? ` · ${m.phone}` : ''}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11.5px] font-bold text-[#334155]">
                            {ROLE_LABELS[m.role]} · {m.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[14px] font-extrabold text-[#0F172A] mb-2">
                      Nhật ký kiểm toán gần nhất ({detailData.recentAuditLogs.length})
                    </h4>
                    {detailData.recentAuditLogs.length === 0 ? (
                      <p className="text-[13px] text-[#64748B]">
                        Chưa có bản ghi nhật ký nào cho tổ chức này.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                        {detailData.recentAuditLogs.map(log => (
                          <li
                            key={log.id}
                            className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[12.5px]"
                          >
                            <div>
                              <span className="font-bold text-[#0F172A]">
                                {getAuditActionLabel(log.action)}
                              </span>
                              <span className="text-[#64748B] ml-2">
                                bởi {log.actorEmail ?? log.actorRole ?? 'SYSTEM'}
                              </span>
                            </div>
                            <span className="text-[#64748B] tabular-nums">
                              {formatAdminDateTime(log.createdAt)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
