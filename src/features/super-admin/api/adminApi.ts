import { fetcher } from '@/api/Fetcher';
import {
  AdminAuditLogPageResponse,
  AdminOverviewResponse,
  AdminPageResponse,
  AdminPlanItem,
  AdminResourceTypeItem,
  AdminTenantDetail,
  AdminTenantSummary,
  CreateAdminPlanPayload,
  ResourceCategory,
  TenantStatus,
  UpdateAdminPlanPayload,
  UpsertSystemResourceTypePayload,
} from '../types';

export const superAdminApi = {
  getOverview: () =>
    fetcher<AdminOverviewResponse>({
      url: '/admin/overview',
      method: 'GET',
    }),

  listPlans: () =>
    fetcher<AdminPlanItem[]>({
      url: '/admin/plans',
      method: 'GET',
    }),

  createPlan: (payload: CreateAdminPlanPayload) =>
    fetcher<AdminPlanItem>({
      url: '/admin/plans',
      method: 'POST',
      data: payload,
    }),

  updatePlan: (code: string, payload: UpdateAdminPlanPayload) =>
    fetcher<AdminPlanItem>({
      url: `/admin/plans/${encodeURIComponent(code)}`,
      method: 'PUT',
      data: payload,
    }),

  listTenants: (params: {
    status?: TenantStatus | '';
    planCode?: string;
    q?: string;
    page?: number;
    size?: number;
  }) => {
    const query: Record<string, string | number> = {};
    if (params.status) query.status = params.status;
    if (params.planCode) query.planCode = params.planCode;
    if (params.q?.trim()) query.q = params.q.trim();
    if (params.page !== undefined) query.page = params.page;
    if (params.size !== undefined) query.size = params.size;

    return fetcher<AdminPageResponse<AdminTenantSummary>>({
      url: '/admin/tenants',
      method: 'GET',
      params: query,
    });
  },

  getTenantDetail: (tenantId: string) =>
    fetcher<AdminTenantDetail>({
      url: `/admin/tenants/${tenantId}`,
      method: 'GET',
    }),

  updateTenantStatus: (
    tenantId: string,
    payload: { status: TenantStatus; suspendedReason?: string | null },
  ) =>
    fetcher<AdminTenantSummary>({
      url: `/admin/tenants/${tenantId}/status`,
      method: 'PATCH',
      data: payload,
    }),

  updateTenantPlan: (
    tenantId: string,
    payload: { planCode: string; planExpiresAt?: string | null },
  ) =>
    fetcher<AdminTenantSummary>({
      url: `/admin/tenants/${tenantId}/plan`,
      method: 'PATCH',
      data: payload,
    }),

  listResourceTypes: (params?: {
    category?: ResourceCategory | '';
    includeInactive?: boolean;
  }) => {
    const query: Record<string, string | boolean> = {};
    if (params?.category) query.category = params.category;
    if (params?.includeInactive !== undefined) {
      query.includeInactive = params.includeInactive;
    }
    return fetcher<AdminResourceTypeItem[]>({
      url: '/admin/resource-types',
      method: 'GET',
      params: query,
    });
  },

  createResourceType: (payload: UpsertSystemResourceTypePayload) =>
    fetcher<AdminResourceTypeItem>({
      url: '/admin/resource-types',
      method: 'POST',
      data: payload,
    }),

  updateResourceType: (id: string, payload: UpsertSystemResourceTypePayload) =>
    fetcher<AdminResourceTypeItem>({
      url: `/admin/resource-types/${id}`,
      method: 'PUT',
      data: payload,
    }),

  deleteResourceType: (id: string) =>
    fetcher<null>({
      url: `/admin/resource-types/${id}`,
      method: 'DELETE',
    }),

  listAuditLogs: (params: {
    action?: string;
    targetType?: string;
    actorRole?: string;
    tenantId?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
    size?: number;
  }) => {
    const query: Record<string, string | number> = {};
    if (params.action) query.action = params.action;
    if (params.targetType) query.targetType = params.targetType;
    if (params.actorRole) query.actorRole = params.actorRole;
    if (params.tenantId) query.tenantId = params.tenantId;
    if (params.q?.trim()) query.q = params.q.trim();
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    if (params.page !== undefined) query.page = params.page;
    if (params.size !== undefined) query.size = params.size;

    return fetcher<AdminAuditLogPageResponse>({
      url: '/admin/audit-logs',
      method: 'GET',
      params: query,
    });
  },
};
