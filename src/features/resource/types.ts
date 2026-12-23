export type ResourceCategory = 'THE_THAO' | 'HOC_TAP';

export type AttributeFieldType = 'select' | 'boolean' | 'number' | 'text';

export interface AttributeSchemaField {
  key: string;
  label: string;
  type: AttributeFieldType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface ResourceTypeResponse {
  id: string;
  tenantId: string | null;
  system: boolean;
  code: string;
  name: string;
  category: ResourceCategory;
  icon: string | null;
  slotMinutes: number;
  attributeSchema: Array<Record<string, unknown>>;
  filterSchema: Array<Record<string, unknown>>;
  policyKey: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceResponse {
  id: string;
  tenantId: string;
  venueId: string;
  resourceTypeId: string;
  resourceTypeCode: string | null;
  resourceTypeName: string | null;
  resourceTypeCategory: ResourceCategory | null;
  slotMinutes: number | null;
  name: string;
  description: string | null;
  capacity: number | null;
  attributes: Record<string, unknown>;
  active: boolean;
  sortOrder: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface TenantResourceUsageResponse {
  tenantId: string;
  planCode: string;
  activeResources: number;
  maxResources: number | null;
  remainingResources: number | null;
  hasReports: boolean;
}

export interface CreateResourcePayload {
  resourceTypeId: string;
  name: string;
  description?: string;
  capacity?: number | null;
  attributes?: Record<string, unknown>;
  active?: boolean;
  sortOrder?: number;
}

export interface UpdateResourcePayload {
  resourceTypeId: string;
  name: string;
  description?: string;
  capacity?: number | null;
  attributes?: Record<string, unknown>;
  active: boolean;
  sortOrder?: number;
  version: number;
}
