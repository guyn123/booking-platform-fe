import { fetcher } from '@/api/Fetcher';
import {
  AuthSessionResponse,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  UserProfile,
  VerifyEmailPayload,
} from '../types';

export const authApi = {
  login: (payload: LoginPayload) =>
    fetcher<AuthSessionResponse>(
      {
        url: '/auth/login',
        method: 'POST',
        data: {
          email: payload.email.trim(),
          password: payload.password,
        },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  register: (payload: RegisterPayload) =>
    fetcher<UserProfile>(
      {
        url: '/auth/register',
        method: 'POST',
        data: {
          email: payload.email.trim(),
          password: payload.password,
          fullName: payload.fullName.trim(),
          ...(payload.phone?.trim() ? { phone: payload.phone.trim() } : {}),
        },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  getMe: () =>
    fetcher<UserProfile>(
      {
        url: '/auth/me',
        method: 'GET',
      },
      { withAuth: true },
    ),

  refresh: (refreshToken: string) =>
    fetcher<AuthSessionResponse>(
      {
        url: '/auth/refresh',
        method: 'POST',
        data: { refreshToken },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  logout: (refreshToken: string) =>
    fetcher<null>(
      {
        url: '/auth/logout',
        method: 'POST',
        data: { refreshToken },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  verifyEmail: (payload: VerifyEmailPayload) =>
    fetcher<null>(
      {
        url: '/auth/verify-email',
        method: 'POST',
        data: {
          email: payload.email.trim(),
          otp: payload.otp.trim(),
        },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  resendVerificationOtp: (email: string) =>
    fetcher<null>(
      {
        url: '/auth/resend-verification-otp',
        method: 'POST',
        data: { email: email.trim() },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  forgotPassword: (email: string) =>
    fetcher<null>(
      {
        url: '/auth/forgot-password',
        method: 'POST',
        data: { email: email.trim() },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  resetPassword: (payload: ResetPasswordPayload) =>
    fetcher<null>(
      {
        url: '/auth/reset-password',
        method: 'POST',
        data: {
          email: payload.email.trim(),
          otp: payload.otp.trim(),
          newPassword: payload.newPassword,
        },
      },
      { withAuth: false, skipAuthRefresh: true },
    ),
};
