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
        registered: '1',
        email: values.email.trim(),
      });
      router.replace(`${Config.PATHNAME.LOGIN}?${params.toString()}`);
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

  return (
    <div className="w-full max-w-[440px] bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] p-6 sm:p-8">
      <div className="inline-flex items-center gap-2.5 mb-3">
        <span
          className="inline-block w-6 h-[2px] bg-[#2446D8]"
          aria-hidden="true"
        />
        <span className="text-[12px] font-bold uppercase tracking-wide text-[#2446D8]">
          Tạo tài khoản mới
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-[#14213D]">
        Đăng ký ĐặtChỗ
      </h1>
      <p className="mt-2 text-[14px] text-[#4F5F75]">
        Tạo tài khoản bằng email và mật khẩu để bắt đầu sử dụng hệ thống.
      </p>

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
            htmlFor="register-full-name"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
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
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.fullName && (
            <p
              id="register-full-name-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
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
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.email && (
            <p
              id="register-email-error"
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
              htmlFor="register-password"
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
            id="register-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Tối thiểu 8 ký tự"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'register-password-error' : undefined
            }
            {...register('password')}
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.password && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-[13px] font-bold text-[#14213D] mb-1.5"
          >
            Xác nhận mật khẩu
          </label>
          <input
            id="register-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? 'register-confirm-password-error'
                : undefined
            }
            {...register('confirmPassword')}
            className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
          />
          {errors.confirmPassword && (
            <p
              id="register-confirm-password-error"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[48px] bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#CBD5E1] text-center text-[13px] text-[#4F5F75]">
        Đã có tài khoản?{' '}
        <Link
          href={Config.PATHNAME.LOGIN}
          className="font-bold text-[#2446D8] hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
