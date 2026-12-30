export type CustomerFlagAction = 'REQUIRE_DEPOSIT' | 'BLOCK';

export interface CustomerFlagSummary {
  id: string;
  action: CustomerFlagAction;
  noShowCount: number;
  reason: string | null;
}

export interface CustomerFlagResponse {
  id: string;
  tenantId: string;
  email: string | null;
  phone: string | null;
  action: CustomerFlagAction;
  noShowCount: number;
  reason: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerFlagPayload {
  email?: string;
  phone?: string;
  action: CustomerFlagAction;
  noShowCount?: number;
  reason?: string;
}

export interface UpdateCustomerFlagPayload {
  email?: string;
  phone?: string;
  action: CustomerFlagAction;
  noShowCount?: number;
  reason?: string;
}

export interface MarkNoShowPayload {
  reason?: string;
  flagCustomer?: boolean;
  flagAction?: CustomerFlagAction;
}
