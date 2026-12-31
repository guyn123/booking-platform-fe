'use client';

import { FormEvent, Fragment, useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { useTokenStore } from '@/stores/tokenStore';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { superAdminApi } from '../api/adminApi';
import { AdminAuditLogPageResponse } from '../types';
import {
  formatAdminDateTime,
  getAuditActionLabel,
} from '../utils/adminFormatters';

const PAGE_SIZE = 25;

export function AdminAuditLogsTab() {
  const accessToken = useTokenStore(state => state.accessToken);
  const userRole = useUserStore(state => state.user?.role);
  const isSuperAdminReady =
    Boolean(accessToken) && userRole === EAccountRole.SUPER_ADMIN;

  const [actionFilter, setActionFilter] = useState<string>('');
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>('');
  const [actorRoleFilter, setActorRoleFilter] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const [page, setPage] = useState<number>(0);

  const [data, setData] = useState<AdminAuditLogPageResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await superAdminApi.listAuditLogs({
        action: actionFilter || undefined,
        targetType: targetTypeFilter || undefined,
        actorRole: actorRoleFilter || undefined,
        q: appliedQuery || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(res);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải nhật ký kiểm toán.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    actionFilter,
    targetTypeFilter,
    actorRoleFilter,
    appliedQuery,
    fromDate,
    toDate,
    page,
  ]);

  useEffect(() => {
    if (!isSuperAdminReady) {
      return;
    }
    void fetchLogs();
  }, [isSuperAdminReady, fetchLogs]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setAppliedQuery(searchInput.trim());
  };

  const resetFilters = () => {
    setActionFilter('');
    setTargetTypeFilter('');
    setActorRoleFilter('');
    setFromDate('');
    setToDate('');
    setSearchInput('');
    setAppliedQuery('');
    setPage(0);
  };

  const items = data?.items ?? [];

  return (
    <section aria-labelledby="admin-audit-heading" className="space-y-5">
      <div>
        <h2
          id="admin-audit-heading"
          className="text-[18px] font-extrabold text-[#0F172A]"
        >
          Nhật ký kiểm toán hệ thống
        </h2>
        <p className="text-[13.5px] text-[#64748B] mt-0.5">
          Bản ghi chỉ-đọc lưu vết toàn bộ thao tác nhạy cảm: khóa/mở tổ chức,
          đổi gói cước, thay đổi tài khoản ngân hàng, hoàn tiền, gắn cờ khách
          hàng và quản lý nhân sự.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <input
          type="search"
          aria-label="Tìm theo hành động hoặc mã đối tượng"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Tìm action / target ID..."
          className="h-[38px] rounded-xl border border-[#E2E8F0] px-3 text-[13px] text-[#0F172A]"
        />

        <select
          aria-label="Lọc theo hành động"
          value={actionFilter}
          onChange={e => {
            setPage(0);
            setActionFilter(e.target.value);
          }}
          className="h-[38px] rounded-xl border border-[#E2E8F0] px-3 text-[13px] text-[#334155] bg-white"
        >
          <option value="">Tất cả hành động</option>
          {(data?.availableActions ?? []).map(act => (
            <option key={act} value={act}>
              {getAuditActionLabel(act)}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo đối tượng"
          value={targetTypeFilter}
          onChange={e => {
            setPage(0);
            setTargetTypeFilter(e.target.value);
          }}
          className="h-[38px] rounded-xl border border-[#E2E8F0] px-3 text-[13px] text-[#334155] bg-white"
        >
          <option value="">Tất cả đối tượng</option>
          {(data?.availableTargetTypes ?? []).map(tt => (
            <option key={tt} value={tt}>
              {tt}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo vai trò thực hiện"
          value={actorRoleFilter}
          onChange={e => {
            setPage(0);
            setActorRoleFilter(e.target.value);
          }}
          className="h-[38px] rounded-xl border border-[#E2E8F0] px-3 text-[13px] text-[#334155] bg-white"
        >
          <option value="">Tất cả vai trò</option>
          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          <option value="OWNER">OWNER</option>
          <option value="STAFF">STAFF</option>
          <option value="SYSTEM">SYSTEM</option>
        </select>

        <div className="flex items-center gap-2">
          <label
            htmlFor="audit-from-date"
            className="text-[12px] font-semibold text-[#64748B] shrink-0"
          >
            Từ
          </label>
          <input
            id="audit-from-date"
            type="date"
            aria-label="Từ ngày"
            value={fromDate}
            onChange={e => {
              setPage(0);
              setFromDate(e.target.value);
            }}
            className="h-[38px] flex-1 min-w-[140px] rounded-xl border border-[#E2E8F0] px-2.5 text-[13px] text-[#0F172A]"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="audit-to-date"
            className="text-[12px] font-semibold text-[#64748B] shrink-0"
          >
            Đến
          </label>
          <input
            id="audit-to-date"
            type="date"
            aria-label="Đến ngày"
            value={toDate}
            onChange={e => {
              setPage(0);
              setToDate(e.target.value);
            }}
            className="h-[38px] flex-1 min-w-[140px] rounded-xl border border-[#E2E8F0] px-2.5 text-[13px] text-[#0F172A]"
          />
        </div>

        <div className="sm:col-span-2 flex items-center justify-end gap-2">
          <button
            type="submit"
            className="h-[38px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 text-[13px] font-bold text-white cursor-pointer"
          >
            Tra cứu
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="h-[38px] rounded-xl border border-[#E2E8F0] px-4 text-[12.5px] font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Xóa lọc
          </button>
        </div>
      </form>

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
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="h-12 rounded-xl bg-[#F1F5F9] animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[15px] font-bold text-[#0F172A]">
              Chưa có bản ghi nhật ký nào khớp điều kiện
            </p>
            <p className="text-[13.5px] text-[#64748B] mt-1">
              Mọi thao tác quản trị hoặc vận hành nhạy cảm sẽ tự động được ghi
              lại tại đây.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 px-4">Thời điểm</th>
                  <th className="py-3 px-4">Tác nhân</th>
                  <th className="py-3 px-4">Hành động</th>
                  <th className="py-3 px-4">Đối tượng / Tổ chức</th>
                  <th className="py-3 px-4">IP</th>
                  <th className="py-3 px-4 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
                {items.map(log => {
                  const isExpanded = expandedId === log.id;
                  return (
                    <Fragment key={log.id}>
                      <tr className="hover:bg-[#F8FAFC]/80">
                        <td className="py-3 px-4 whitespace-nowrap text-[#475569] tabular-nums">
                          {formatAdminDateTime(log.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={clsx(
                                'inline-flex rounded-md px-1.5 py-0.5 text-[10.5px] font-extrabold',
                                log.actorRole === 'SUPER_ADMIN'
                                  ? 'bg-[#0F172A] text-white'
                                  : log.actorRole === 'OWNER'
                                    ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                                    : 'bg-[#F1F5F9] text-[#475569]',
                              )}
                            >
                              {log.actorRole ?? 'SYSTEM'}
                            </span>
                            <span className="font-semibold text-[#0F172A]">
                              {log.actorName ?? 'Hệ thống'}
                            </span>
                          </div>
                          {log.actorEmail && (
                            <p className="text-[11.5px] text-[#64748B] mt-0.5">
                              {log.actorEmail}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-[#0F172A]">
                            {getAuditActionLabel(log.action)}
                          </p>
                          <p className="text-[11.5px] font-mono text-[#64748B]">
                            {log.action}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#334155]">
                            {log.targetType ?? '—'}
                            {log.targetId ? (
                              <span className="ml-1 font-mono text-[11.5px] text-[#64748B]">
                                #{log.targetId.slice(0, 12)}
                              </span>
                            ) : null}
                          </p>
                          {log.tenantName && (
                            <p className="text-[11.5px] text-[#64748B] mt-0.5">
                              Tổ chức: {log.tenantName}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-[#64748B]">
                          {log.ip ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedId(isExpanded ? null : log.id)
                            }
                            className="rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-2.5 py-1 text-[12px] font-semibold text-[#334155] cursor-pointer"
                          >
                            {isExpanded ? 'Thu gọn' : 'JSON'}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[#F8FAFC]">
                          <td colSpan={6} className="px-4 py-3">
                            <pre className="rounded-xl bg-[#0F172A] text-[#E2E8F0] p-3.5 text-[12px] font-mono overflow-x-auto">
                              {JSON.stringify(
                                {
                                  id: log.id,
                                  targetType: log.targetType,
                                  targetId: log.targetId,
                                  tenantId: log.tenantId,
                                  detail: log.detail,
                                },
                                null,
                                2,
                              )}
                            </pre>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-[13px] text-[#475569]">
            <span>
              Trang <strong>{data.page + 1}</strong> /{' '}
              <strong>{data.totalPages}</strong> ({data.totalItems} bản ghi)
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
    </section>
  );
}
