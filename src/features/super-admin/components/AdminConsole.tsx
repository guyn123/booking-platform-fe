'use client';

import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { useTokenStore } from '@/stores/tokenStore';
import { useUserStore } from '@/stores/userStore';
import { EAccountRole } from '@/types/common';
import { superAdminApi } from '../api/adminApi';
import {
  AdminOverviewResponse,
  AdminPlanItem,
  AdminResourceTypeItem,
} from '../types';
import { AdminAuditLogsTab } from './AdminAuditLogsTab';
import { AdminPlansTab } from './AdminPlansTab';
import { AdminResourceTypesTab } from './AdminResourceTypesTab';
import { AdminTenantsTab } from './AdminTenantsTab';

type AdminTabKey = 'tenants' | 'plans' | 'resource-types' | 'audit-logs';

const TABS: { key: AdminTabKey; label: string }[] = [
  { key: 'tenants', label: 'Tổ chức (Tenants)' },
  { key: 'plans', label: 'Gói dịch vụ (Plans)' },
  { key: 'resource-types', label: 'Loại tài nguyên' },
  { key: 'audit-logs', label: 'Nhật ký kiểm toán' },
];

export function AdminConsole() {
  const accessToken = useTokenStore(state => state.accessToken);
  const user = useUserStore(state => state.user);
  const isSuperAdminReady =
    Boolean(accessToken) && user?.role === EAccountRole.SUPER_ADMIN;
  const [activeTab, setActiveTab] = useState<AdminTabKey>('tenants');

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [plans, setPlans] = useState<AdminPlanItem[]>([]);
  const [resourceTypes, setResourceTypes] = useState<AdminResourceTypeItem[]>(
    [],
  );
  const [isLoadingMeta, setIsLoadingMeta] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCoreData = useCallback(async () => {
    setIsLoadingMeta(true);
    setErrorMsg(null);
    try {
      const [overviewRes, plansRes, rtRes] = await Promise.all([
        superAdminApi.getOverview(),
        superAdminApi.listPlans(),
        superAdminApi.listResourceTypes({ includeInactive: true }),
      ]);
      setOverview(overviewRes);
      setPlans(plansRes);
      setResourceTypes(rtRes);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải dữ liệu quản trị hệ thống.',
      );
    } finally {
      setIsLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    if (!isSuperAdminReady) {
      return;
    }
    void loadCoreData();
  }, [isSuperAdminReady, loadCoreData]);

  if (user && user.role !== EAccountRole.SUPER_ADMIN) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 sm:px-6 py-12">
        <div className="rounded-2xl border border-[#FECACA] bg-white p-8 text-center">
          <h1 className="text-[20px] font-extrabold text-[#0F172A]">
            Không có quyền truy cập khu vực Quản trị hệ thống
          </h1>
          <p className="text-[14px] text-[#64748B] mt-2">
            Trang này chỉ dành riêng cho tài khoản Super Admin của nền tảng
            ĐặtChỗ.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-5 sm:px-6 py-7 space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#0F172A] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Super Admin Console
          </span>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#0F172A] mt-2">
            Quản trị nền tảng ĐặtChỗ
          </h1>
          <p className="text-[14px] text-[#64748B] mt-1">
            Điều phối tổ chức, gói dịch vụ SaaS, danh mục loại sân/phòng chuẩn
            và giám sát nhật ký kiểm toán toàn hệ thống.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCoreData()}
          disabled={isLoadingMeta}
          className="inline-flex h-[40px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-bold text-[#334155] disabled:opacity-60 cursor-pointer"
        >
          {isLoadingMeta ? 'Đang làm mới...' : 'Làm mới số liệu'}
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-medium text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {/* Platform KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-[12.5px] font-bold text-[#64748B]">
            Tổ chức (Tenants)
          </p>
          <p className="text-[28px] font-extrabold text-[#0F172A] mt-1 tabular-nums">
            {overview ? overview.totalTenants : '—'}
          </p>
          <p className="text-[12.5px] text-[#475569] mt-1">
            {overview
              ? `${overview.activeTenants} hoạt động · ${overview.suspendedTenants} tạm ngưng`
              : 'Đang tải...'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-[12.5px] font-bold text-[#64748B]">
            Cơ sở & Tài nguyên
          </p>
          <p className="text-[28px] font-extrabold text-[#0F172A] mt-1 tabular-nums">
            {overview ? overview.totalActiveResources : '—'}
          </p>
          <p className="text-[12.5px] text-[#475569] mt-1">
            {overview
              ? `${overview.activeVenues}/${overview.totalVenues} cơ sở mở · ${overview.totalSystemResourceTypes} loại chuẩn`
              : 'Đang tải...'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-[12.5px] font-bold text-[#64748B]">
            Người dùng & Đơn đặt
          </p>
          <p className="text-[28px] font-extrabold text-[#0F172A] mt-1 tabular-nums">
            {overview ? overview.totalBookings : '—'}
          </p>
          <p className="text-[12.5px] text-[#475569] mt-1">
            {overview
              ? `${overview.totalUsers} tài khoản (${overview.totalOwners} chủ, ${overview.totalStaff} NV, ${overview.totalCustomers} khách)`
              : 'Đang tải...'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-[12.5px] font-bold text-[#64748B]">
            Nhật ký kiểm toán (24h)
          </p>
          <p className="text-[28px] font-extrabold text-[#1E7EB0] mt-1 tabular-nums">
            {overview ? overview.recentAuditCount24h : '—'}
          </p>
          <p className="text-[12.5px] text-[#475569] mt-1">
            {overview
              ? `${overview.activePlans} gói dịch vụ đang mở bán`
              : 'Đang tải...'}
          </p>
        </div>
      </div>

      {/* Navigation tabs */}
      <div
        role="tablist"
        aria-label="Danh mục quản trị hệ thống"
        className="flex items-center gap-1.5 border-b border-[#E2E8F0] overflow-x-auto pb-px"
      >
        {TABS.map(tab => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'shrink-0 px-4 py-2.5 text-[14px] font-bold border-b-2 transition-colors cursor-pointer',
                selected
                  ? 'border-[#329DD2] text-[#1E7EB0]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'tenants' && (
          <AdminTenantsTab plans={plans} onDataMutated={loadCoreData} />
        )}
        {activeTab === 'plans' && (
          <AdminPlansTab
            plans={plans}
            isLoading={isLoadingMeta}
            onRefresh={loadCoreData}
          />
        )}
        {activeTab === 'resource-types' && (
          <AdminResourceTypesTab
            resourceTypes={resourceTypes}
            isLoading={isLoadingMeta}
            onRefresh={loadCoreData}
          />
        )}
        {activeTab === 'audit-logs' && <AdminAuditLogsTab />}
      </div>
    </div>
  );
}
