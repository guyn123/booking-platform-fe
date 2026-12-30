export type TenantStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';

export type VenueStatus = 'ACTIVE' | 'HIDDEN';

export interface TenantResponse {
  id: string;
  name: string;
  status: TenantStatus;
  planCode: string;
  planName: string;
  maxResources: number | null;
  hasReports: boolean;
  planExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OpeningHoursItem {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
}

export interface VenueResponse {
  id: string;
  tenantId: string;
  slug: string;
  name: string;
  description: string | null;
  address: string;
  ward: string | null;
  district: string | null;
  city: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  contactEmail: string | null;
  timezone: string;
  status: VenueStatus;
  bankBin?: string | null;
  bankShortName?: string | null;
  bankAccountNo?: string | null;
  bankAccountName?: string | null;
  bankConfigured?: boolean;
  version: number;
  openingHours: OpeningHoursItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantPayload {
  name: string;
}

export interface UpdateTenantPayload {
  name: string;
}

export interface CreateVenuePayload {
  slug: string;
  name: string;
  description?: string;
  address: string;
  ward?: string;
  district?: string;
  city: string;
  phone?: string;
  contactEmail?: string;
  timezone?: string;
  openingHours?: OpeningHoursItem[];
}

export interface UpdateVenuePayload {
  slug: string;
  name: string;
  description?: string;
  address: string;
  ward?: string;
  district?: string;
  city: string;
  phone?: string;
  contactEmail?: string;
  timezone?: string;
  status: VenueStatus;
  version: number;
}

export interface SlugCheckResponse {
  slug: string;
  valid: boolean;
  available: boolean;
}
