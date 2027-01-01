'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import Config from '@/config';
import { authApi } from '../api/authApi';
import { PasswordVisibilityToggle } from './PasswordVisibilityToggle';

interface ResetPasswordValues {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

const resetSchema: yup.ObjectSchema<ResetPasswordValues> = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email không được để trống')
    .email('Email không đúng định dạng'),
  otp: yup
    .string()
    .trim()
    .required('Vui lòng nhập mã OTP 6 chữ số')
    .matches(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
  newPassword: yup
    .string()
    .required('Mật khẩu mới không được để trống')
    .min(8, 'Mật khẩu mới phải từ 8 đến 100 ký tự')
    .max(100, 'Mật khẩu mới phải từ 8 đến 100 ký tự'),
  confirmPassword: yup
    .string()
    .required('Vui lòng nhập lại mật khẩu mới')
    .oneOf([yup.ref('newPassword')], 'Mật khẩu xác nhận không khớp'),
});

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledEmail = searchParams.get('email') ?? '';
  const justSent = searchParams.get('sent') === '1';

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(
    justSent
      ? 'Nếu email tồn tại trên hệ thống, mã OTP đặt lại mật khẩu đã được gửi tới hộp thư của bạn.'
      : null,
  );
  const [cooldown, setCooldown] = useState<number>(justSent ? 60 : 0);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: yupResolver(resetSchema),
    defaultValues: {
      email: prefilledEmail,
      otp: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null);
    setStatusMessage(null);
    try {
      await authApi.resetPassword({
        email: values.email,
        otp: values.otp,
        newPassword: values.newPassword,
      });

      const params = new URLSearchParams({
        reset: '1',
        email: values.email.trim(),
      });
      router.replace(`${Config.PATHNAME.LOGIN}?${params.toString()}`);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'OTP_INVALID' || error.code === 'OTP_EXPIRED') {
          setError('otp', { message: error.message });
        }
        setFormError(error.message);
      } else {
        setFormError('Không thể đặt lại mật khẩu lúc này. Vui lòng thử lại.');
      }
    }
  };

  const handleResend = async () => {
    const email = getValues('email')?.trim();
    if (!email) {
      setError('email', { message: 'Vui lòng nhập email trước khi gửi lại mã' });
      return;
    }
    setFormError(null);
    setIsResending(true);
    try {
      await authApi.forgotPassword(email);
      setStatusMessage('Đã gửi lại mã OTP đặt lại mật khẩu tới hộp thư của bạn.');
      setCooldown(60);
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : 'Không thể gửi lại mã OTP.',
      );
    } finally {
      setIsResending(false);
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
        <span
          className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
          aria-hidden="true"
        />
        <span className="text-[12px] font-bold text-[#1E7EB0]">
          Đặt lại mật khẩu
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
        Tạo mật khẩu mới
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
        Nhập mã OTP 6 chữ số đã gửi qua email và thiết lập mật khẩu mới cho tài
        khoản của bạn.
      </p>

      {statusMessage && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#BAE6FD] bg-[#EAF6FC] px-3.5 py-3 text-[13px] font-semibold text-[#1E7EB0]"
        >
          {statusMessage}
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          {formError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-4"
      >
        <div>
          <label
            htmlFor="reset-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email tài khoản
          </label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className={getInputClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="reset-otp"
              className="block text-[13px] font-semibold text-[#0F172A]"
            >
              Mã OTP (6 chữ số)
            </label>
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || cooldown > 0}
              className="text-[12px] font-bold text-[#1E7EB0] hover:underline disabled:text-[#94A3B8] disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
            >
              {isResending
                ? 'Đang gửi...'
                : cooldown > 0
                  ? `Gửi lại (${cooldown}s)`
                  : 'Gửi lại mã'}
            </button>
          </div>
          <input
            id="reset-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            aria-invalid={Boolean(errors.otp)}
            {...register('otp')}
            className={`${getInputClass(Boolean(errors.otp))} font-mono text-[18px] font-extrabold tracking-[0.45em] text-center`}
          />
          {errors.otp && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.otp.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-new-password"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Mật khẩu mới
          </label>
          <div className="relative">
            <input
              id="reset-new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự"
              aria-invalid={Boolean(errors.newPassword)}
              {...register('newPassword')}
              className={getInputClass(Boolean(errors.newPassword), true)}
            />
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword(prev => !prev)}
            />
          </div>
          {errors.newPassword && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Xác nhận mật khẩu mới
          </label>
          <div className="relative">
            <input
              id="reset-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu mới"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
              className={getInputClass(Boolean(errors.confirmPassword), true)}
            />
            <PasswordVisibilityToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(prev => !prev)}
            />
          </div>
          {errors.confirmPassword && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[48px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-white text-[14px] font-bold shadow-md shadow-[#EB2F33]/25 transition-all cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[13.5px] text-[#475569]">
        <Link
          href={Config.PATHNAME.LOGIN}
          className="font-bold text-[#1E7EB0] hover:underline"
        >
          ← Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
}
