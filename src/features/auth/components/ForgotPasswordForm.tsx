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

interface ForgotPasswordValues {
  email: string;
}

const forgotSchema: yup.ObjectSchema<ForgotPasswordValues> = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email không được để trống')
    .email('Email không đúng định dạng'),
});

export function ForgotPasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: yupResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null);
    try {
      await authApi.forgotPassword(values.email);
      const params = new URLSearchParams({
        sent: '1',
        email: values.email.trim(),
      });
      router.push(`${Config.PATHNAME.RESET_PASSWORD}?${params.toString()}`);
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Không thể gửi yêu cầu đặt lại mật khẩu lúc này.',
      );
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-2xl bg-white border border-[#E2E8F0] shadow-lg shadow-[#0F172A]/[0.05] p-6 sm:p-8">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3 py-1 mb-4">
        <span
          className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
          aria-hidden="true"
        />
        <span className="text-[12px] font-bold text-[#1E7EB0]">
          Quên mật khẩu
        </span>
      </div>

      <h1 className="text-[26px] font-extrabold tracking-[-0.025em] text-[#0F172A]">
        Khôi phục mật khẩu
      </h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
        Nhập email đã đăng ký tài khoản ĐặtChỗ. Chúng tôi sẽ gửi mã OTP 6 chữ
        số để bạn đặt lại mật khẩu mới.
      </p>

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
            htmlFor="forgot-email"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            Email tài khoản
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="ban@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className={`w-full h-[46px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
              errors.email
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
            }`}
          />
          {errors.email && (
            <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#B91C1C]">
              {errors.email.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full h-[48px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white text-[14px] font-bold shadow-md shadow-[#329DD2]/25 transition-all cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? 'Đang gửi mã OTP...' : 'Gửi mã OTP đặt lại mật khẩu'}
        </button>
      </form>

      <p className="mt-6 pt-5 border-t border-[#E2E8F0] text-center text-[13.5px] text-[#475569]">
        Nhớ mật khẩu rồi?{' '}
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
