'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import Config from '@/config';
import { useTokenStore } from '@/stores/tokenStore';
import { authApi } from '../api/authApi';
import {
  canRoleAccessPath,
  getDefaultRouteForRole,
  isSafeRedirectPath,
} from '../utils/roleRouting';

interface LoginFormValues {
  email: string;
  password: string;
}

const loginSchema: yup.ObjectSchema<LoginFormValues> = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email không được để trống')
    .email('Email không đúng định dạng'),
  password: yup.string().required('Mật khẩu không được để trống'),
});

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useTokenStore(state => state.setSession);

  const prefilledEmail = searchParams.get('email') ?? '';
  const justRegistered = searchParams.get('registered') === '1';
  const justVerified = searchParams.get('verified') === '1';
  const justReset = searchParams.get('reset') === '1';
  const nextPath = searchParams.get('next');

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: prefilledEmail,
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    setUnverifiedEmail(null);
    try {
      const session = await authApi.login(values);
      setSession(session);

      const targetPath =
        isSafeRedirectPath(nextPath) &&
        canRoleAccessPath(nextPath, session.user.role)
          ? nextPath
          : getDefaultRouteForRole(session.user.role);

      router.replace(targetPath);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'EMAIL_NOT_VERIFIED') {
          setUnverifiedEmail(values.email.trim());
        }
        if (error.fieldErrors) {
          if (error.fieldErrors.email) {
            setError('email', { message: error.fieldErrors.email });
          }
          if (error.fieldErrors.password) {
            setError('password', { message: error.fieldErrors.password });
          }
        }
        setFormError(error.message);
      } else {
        setFormError('Không thể đăng nhập lúc này. Vui lòng thử lại.');
      }
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-lg shadow-[#0F172A]/[0.05] p-6 sm:p-8">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3 py-1 mb-4">
        <span className="h-1.5 w-1.5 rounded-full bg-[#329DD2]" aria-hidden="true" />
        <span className="text-[12px] font-bold text-[#1E7EB0]">
          Tài khoản ĐặtChỗ
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
        Đăng nhập
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
        Nhập email và mật khẩu để truy cập lịch đặt chỗ hoặc quản lý cơ sở.
      </p>

      {(justRegistered || justVerified || justReset) && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-[13px] font-semibold text-[#059669]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" fill="#10B981" />
            <path
              d="M5 8.2L7 10.2L11 6"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {justVerified
              ? 'Xác thực email thành công! Bạn có thể đăng nhập ngay bây giờ.'
              : justReset
                ? 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.'
                : 'Đăng ký tài khoản thành công. Vui lòng đăng nhập để tiếp tục.'}
          </span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          <div className="flex items-start gap-2.5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M8 4.8V8.5M8 11.2H8.01"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span>{formError}</span>
          </div>
          {unverifiedEmail && (
            <div className="mt-2.5 pl-6">
              <Link
                href={`${Config.PATHNAME.VERIFY_EMAIL}?email=${encodeURIComponent(unverifiedEmail)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] px-3 py-1.5 text-[12px] font-bold text-white transition-colors"
              >
                Nhập mã OTP xác thực email ngay →
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
            className={`w-full h-[46px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
              errors.email
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
            }`}
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-[13px] font-semibold text-[#0F172A]"
            >
              Mật khẩu
            </label>
            <div className="flex items-center gap-3">
              <Link
                href={Config.PATHNAME.FORGOT_PASSWORD}
                className="text-[12px] font-semibold text-[#64748B] hover:text-[#1E7EB0] hover:underline"
              >
                Quên mật khẩu?
              </Link>
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="text-[12px] font-semibold text-[#1E7EB0] hover:underline cursor-pointer"
              >
                {showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              </button>
            </div>
          </div>
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'login-password-error' : undefined
            }
            {...register('password')}
            className={`w-full h-[46px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
              errors.password
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
            }`}
          />
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[48px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-white text-[14px] font-bold shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[13.5px] text-[#475569]">
        Chưa có tài khoản?{' '}
        <Link
          href={Config.PATHNAME.REGISTER}
          className="font-bold text-[#1E7EB0] hover:underline"
        >
          Đăng ký miễn phí
        </Link>
      </p>
    </div>
  );
}
