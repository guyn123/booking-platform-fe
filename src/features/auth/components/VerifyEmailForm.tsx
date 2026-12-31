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

interface VerifyEmailFormValues {
  email: string;
  otp: string;
}

const verifySchema: yup.ObjectSchema<VerifyEmailFormValues> = yup.object({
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
});

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledEmail = searchParams.get('email') ?? '';
  const justSent = searchParams.get('sent') === '1';

  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(
    justSent
      ? 'Mã OTP 6 chữ số đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư (kể cả mục Spam/Quảng cáo).'
      : null,
  );
  const [resendCooldown, setResendCooldown] = useState<number>(
    justSent ? RESEND_COOLDOWN_SECONDS : 0,
  );
  const [isResending, setIsResending] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormValues>({
    resolver: yupResolver(verifySchema),
    defaultValues: {
      email: prefilledEmail,
      otp: '',
    },
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const onSubmit = async (values: VerifyEmailFormValues) => {
    setFormError(null);
    setStatusMessage(null);
    try {
      await authApi.verifyEmail({
        email: values.email,
        otp: values.otp,
      });

      const params = new URLSearchParams({
        verified: '1',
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
        setFormError('Không thể xác thực OTP lúc này. Vui lòng thử lại.');
      }
    }
  };

  const handleResendOtp = async () => {
    const email = getValues('email')?.trim();
    if (!email) {
      setError('email', { message: 'Vui lòng nhập email để nhận mã OTP mới' });
      return;
    }
    setFormError(null);
    setStatusMessage(null);
    setIsResending(true);
    try {
      await authApi.resendVerificationOtp(email);
      setStatusMessage(
        'Đã gửi lại mã OTP mới tới hộp thư của bạn. Mã có hiệu lực trong 10 phút.',
      );
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Không thể gửi lại mã OTP lúc này.',
      );
    } finally {
      setIsResending(false);
    }
  };

  const getInputClass = (hasError: boolean) =>
    `w-full h-[46px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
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
          Xác thực email OTP
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
        Nhập mã xác thực
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
        Nhập mã OTP gồm 6 chữ số đã được gửi tới email đăng ký để kích hoạt tài
        khoản ĐặtChỗ.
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
            htmlFor="verify-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email đăng ký
          </label>
          <input
            id="verify-email"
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
          <label
            htmlFor="verify-otp"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Mã OTP (6 chữ số)
          </label>
          <input
            id="verify-otp"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[48px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white text-[14px] font-bold shadow-md shadow-[#329DD2]/25 transition-all cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? 'Đang xác thực...' : 'Xác thực email'}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between gap-3 text-[13px]">
        <span className="text-[#64748B]">Chưa nhận được mã?</span>
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isResending || resendCooldown > 0}
          className="font-bold text-[#1E7EB0] hover:underline disabled:text-[#94A3B8] disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
        >
          {isResending
            ? 'Đang gửi lại...'
            : resendCooldown > 0
              ? `Gửi lại sau ${resendCooldown}s`
              : 'Gửi lại mã OTP'}
        </button>
      </div>

      <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[13.5px] text-[#475569]">
        Đã xác thực tài khoản?{' '}
        <Link
          href={Config.PATHNAME.LOGIN}
          className="font-bold text-[#1E7EB0] hover:underline"
        >
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
}
