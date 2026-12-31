import { EAccountRole } from '@/types/common';

export type TenantStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type ResourceCategory = 'THE_THAO' | 'HOC_TAP';

export interface AdminOverviewResponse {
  totalTenants: number;
  activeTenants: number;
  pendingTenants: number;
  suspendedTenants: number;
  totalVenues: number;
  activeVenues: number;
  totalActiveResources: number;
  totalUsers: number;
  totalOwners: number;
  totalStaff: number;
  totalCustomers: number;
  totalBookings: number;
  activePlans: number;
  totalSystemResourceTypes: number;
  recentAuditCount24h: number;
}

export interface AdminPageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminPlanItem {
  code: string;
  name: string;
  maxResources: number | null;
  hasReports: boolean;
  priceVndPerMonth: number;
  active: boolean;
  tenantCount: number;
  createdAt: string;
}

export interface CreateAdminPlanPayload {
  code: string;
  name: string;
  maxResources: number | null;
  hasReports: boolean;
  priceVndPerMonth: number;
  active: boolean;
}

export interface UpdateAdminPlanPayload {
  name: string;
  maxResources: number | null;
  hasReports: boolean;
  priceVndPerMonth: number;
  active: boolean;
}

export interface AdminTenantSummary {
  id: string;
  name: string;
  status: TenantStatus;
  planCode: string;
  planName: string;
  planExpiresAt: string | null;
  suspendedReason: string | null;
  ownerName: string | null;
  ownerEmail: string | null;
  ownerPhone: string | null;
  venueCount: number;
  staffCount: number;
  activeResources: number;
  maxResources: number | null;
  hasReports: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTenantVenueBrief {
  id: string;
  name: string;
  slug: string;
  city: string;
  district: string | null;
  status: 'ACTIVE' | 'HIDDEN';
  createdAt: string;
}

export interface AdminTenantMemberBrief {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: EAccountRole;
  status: 'ACTIVE' | 'LOCKED';
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminAuditLogItem {
  id: number;
  tenantId: string | null;
  tenantName: string | null;
  actorUserId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  detail: Record<string, unknown>;
  ip: string | null;
  createdAt: string;
}

export interface AdminTenantDetail {
  summary: AdminTenantSummary;
  venues: AdminTenantVenueBrief[];
  members: AdminTenantMemberBrief[];
  recentAuditLogs: AdminAuditLogItem[];
}

export interface AdminResourceTypeItem {
  id: string;
  code: string;
  name: string;
  category: ResourceCategory;
  icon: string | null;
  slotMinutes: number;
  attributeSchema: Record<string, unknown>[];
  filterSchema: Record<string, unknown>[];
  policyKey: string;
  sortOrder: number;
  active: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertSystemResourceTypePayload {
  code: string;
  name: string;
  category: ResourceCategory;
  icon?: string | null;
  slotMinutes: number;
  attributeSchema: Record<string, unknown>[];
  filterSchema: Record<string, unknown>[];
  policyKey?: string;
  sortOrder: number;
  active: boolean;
}

export interface AdminAuditLogPageResponse {
  items: AdminAuditLogItem[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  availableActions: string[];
  availableTargetTypes: string[];
}
