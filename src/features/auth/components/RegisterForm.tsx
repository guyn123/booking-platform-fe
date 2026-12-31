'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import Config from '@/config';
import { authApi } from '../api/authApi';
import { PasswordVisibilityToggle } from './PasswordVisibilityToggle';

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const registerSchema: yup.ObjectSchema<RegisterFormValues> = yup.object({
  fullName: yup
    .string()
    .trim()
    .required('Họ tên không được để trống')
    .max(120, 'Họ tên tối đa 120 ký tự'),
  email: yup
    .string()
    .trim()
    .required('Email không được để trống')
    .email('Email không đúng định dạng'),
  password: yup
    .string()
    .required('Mật khẩu không được để trống')
    .min(8, 'Mật khẩu phải từ 8 đến 100 ký tự')
    .max(100, 'Mật khẩu phải từ 8 đến 100 ký tự'),
  confirmPassword: yup
    .string()
    .required('Vui lòng nhập lại mật khẩu')
    .oneOf([yup.ref('password')], 'Mật khẩu xác nhận không khớp'),
});

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    try {
      await authApi.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });

      const params = new URLSearchParams({
        sent: '1',
        email: values.email.trim(),
      });
      router.replace(`${Config.PATHNAME.VERIFY_EMAIL}?${params.toString()}`);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'EMAIL_ALREADY_EXISTS') {
          setError('email', { message: error.message });
        }
        if (error.fieldErrors) {
          if (error.fieldErrors.fullName) {
            setError('fullName', { message: error.fieldErrors.fullName });
          }
          if (error.fieldErrors.email) {
            setError('email', { message: error.fieldErrors.email });
          }
          if (error.fieldErrors.password) {
            setError('password', { message: error.fieldErrors.password });
          }
        }
        setFormError(error.message);
      } else {
        setFormError('Không thể đăng ký lúc này. Vui lòng thử lại.');
      }
    }
  };

  const getInputClass = (hasError: boolean, withToggle = false) =>
    `w-full h-[46px] rounded-xl ${
      withToggle
        ? 'pl-3.5 pr-11 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden'
        : 'px-3.5'
    } border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
      hasError
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
        : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
    }`;

  return (
    <div className="w-full max-w-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-lg shadow-[#0F172A]/[0.05] p-6 sm:p-8">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3 py-1 mb-4">
        <span className="h-1.5 w-1.5 rounded-full bg-[#329DD2]" aria-hidden="true" />
        <span className="text-[12px] font-bold text-[#1E7EB0]">
          Tạo tài khoản mới
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
        Đăng ký ĐặtChỗ
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
        Tạo tài khoản bằng email và mật khẩu để đặt lịch hoặc mở cơ sở ngay.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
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
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="register-full-name"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Họ và tên
          </label>
          <input
            id="register-full-name"
            type="text"
            autoComplete="name"
            placeholder="Nguyễn Văn A"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={
              errors.fullName ? 'register-full-name-error' : undefined
            }
            {...register('fullName')}
            className={getInputClass(Boolean(errors.fullName))}
          />
          {errors.fullName && (
            <p
              id="register-full-name-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            {...register('email')}
            className={getInputClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Mật khẩu
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'register-password-error' : undefined
              }
              {...register('password')}
              className={getInputClass(Boolean(errors.password), true)}
            />
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword(prev => !prev)}
            />
          </div>
          {errors.password && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Xác nhận mật khẩu
          </label>
          <div className="relative">
            <input
              id="register-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword
                  ? 'register-confirm-password-error'
                  : undefined
              }
              {...register('confirmPassword')}
              className={getInputClass(Boolean(errors.confirmPassword), true)}
            />
            <PasswordVisibilityToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(prev => !prev)}
            />
          </div>
          {errors.confirmPassword && (
            <p
              id="register-confirm-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[48px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-white text-[14px] font-bold shadow-md shadow-[#EB2F33]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[13.5px] text-[#475569]">
        Đã có tài khoản?{' '}
        <Link
          href={Config.PATHNAME.LOGIN}
          className="font-bold text-[#1E7EB0] hover:underline"
        >
          Đăng nhập ngay
        </Link>
      </p>
    </div>
  );
}
