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
  const nextPath = searchParams.get('next');

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
    <div className="w-full max-w-[440px] bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] p-6 sm:p-8">
      <div className="inline-flex items-center gap-2.5 mb-3">
        <span
          className="inline-block w-6 h-[2px] bg-[#2446D8]"
          aria-hidden="true"
        />
        <span className="text-[12px] font-bold uppercase tracking-wide text-[#2446D8]">
          Tài khoản ĐặtChỗ
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-[#14213D]">
        Đăng nhập
      </h1>
      <p className="mt-2 text-[14px] text-[#4F5F75]">
        Nhập email và mật khẩu để truy cập lịch đặt chỗ hoặc quản lý cơ sở.
      </p>

      {justRegistered && (
        <div
          role="status"
          className="mt-5 border-2 border-[#14213D] bg-[#E8F7EE] px-3.5 py-2.5 text-[13px] font-semibold text-[#0F5132]"
        >
          Đăng ký tài khoản thành công. Vui lòng đăng nhập để tiếp tục.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-5 border-2 border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B42318]"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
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
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-[13px] font-bold text-[#14213D]"
            >
              Mật khẩu
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="text-[12px] font-semibold text-[#2446D8] hover:underline cursor-pointer"
            >
              {showPassword ? 'Ẩn' : 'Hiện'}
            </button>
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
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[48px] bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#CBD5E1] text-center text-[13px] text-[#4F5F75]">
        Chưa có tài khoản?{' '}
        <Link
          href={Config.PATHNAME.REGISTER}
          className="font-bold text-[#2446D8] hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
