export enum EAccountRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  OWNER = 'OWNER',
  STAFF = 'STAFF',
  CUSTOMER = 'CUSTOMER',
}

export type UserStatus = 'ACTIVE' | 'LOCKED';

export interface UserProfile {
  id: string;
  tenantId: string | null;
  email: string;
  fullName: string;
  phone: string | null;
  role: EAccountRole;
  status: UserStatus;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  avatar?: string | null;
}

export interface AuthSessionResponse {
  tokenType: string;
  accessToken: string;
  expiresInMs: number;
  refreshToken: string;
  user: UserProfile;
}

export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data?: T;
  timestamp: string;
}
