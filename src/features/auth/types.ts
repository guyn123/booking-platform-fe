export {
  EAccountRole,
  type AuthSessionResponse,
  type UserProfile,
  type UserStatus,
} from '@/types/common';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}
