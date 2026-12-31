'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiError } from '@/api/Fetcher';
import { PasswordVisibilityToggle } from '@/features/auth/components/PasswordVisibilityToggle';
import { formatInstantVietnam } from '@/features/public-booking/utils/publicBookingHelpers';
import { useTokenStore } from '@/stores/tokenStore';
import { publicStaffInvitationApi } from '../api/staffApi';
import { PublicStaffInvitationResponse } from '../types';

export function AcceptInviteView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useTokenStore(state => state.setSession);

  const token = searchParams.get('token')?.trim() ?? '';

  const [invite, setInvite] = useState<PublicStaffInvitationResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const inspect = async () => {
      if (!token) {
        setLoadError('Liên kết lời mời không hợp lệ hoặc thiếu mã xác thực.');
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await publicStaffInvitationApi.inspectInvitation(token);
        if (active) {
          setInvite(data);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof ApiError
              ? err.message
              : 'Không thể kiểm tra lời mời nhân viên lúc này.',
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void inspect();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invite || !token) return;
    setSubmitError(null);

    if (!invite.existingAccount) {
      if (!fullName.trim()) {
        setSubmitError('Vui lòng nhập họ và tên của bạn.');
        return;
      }
      if (password.length < 8) {
        setSubmitError('Mật khẩu tài khoản mới phải có ít nhất 8 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setSubmitError('Mật khẩu xác nhận không khớp.');
        return;
      }
    } else if (!password) {
      setSubmitError('Vui lòng nhập mật khẩu hiện tại của tài khoản để xác nhận.');
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await publicStaffInvitationApi.acceptInvitation(token, {
        fullName: invite.existingAccount ? undefined : fullName.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      setSession(session);
      router.replace('/dashboard');
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Không thể chấp nhận lời mời nhân viên lúc này.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="w-full max-w-[500px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-4"
      >
        <div className="h-6 w-40 rounded-full bg-[#E2E8F0] animate-pulse" />
        <div className="h-8 w-3/4 rounded bg-[#E2E8F0] animate-pulse" />
        <div className="h-24 rounded-xl bg-[#F1F5F9] animate-pulse" />
        <div className="h-12 rounded-xl bg-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  if (loadError || !invite) {
    return (
      <div
        role="alert"
        className="w-full max-w-[500px] rounded-2xl bg-white border border-[#FECACA] shadow-sm p-6 sm:p-8 text-center space-y-4"
      >
        <span className="inline-flex rounded-full bg-[#FEF2F2] px-3 py-1 text-[12px] font-bold text-[#B91C1C]">
          Liên kết không hợp lệ
        </span>
        <h1 className="text-[22px] font-extrabold text-[#0F172A]">
          Không thể mở lời mời nhân viên
        </h1>
        <p className="text-[14px] text-[#475569]">
          {loadError || 'Lời mời không tồn tại hoặc đã bị chủ cơ sở thu hồi.'}
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white"
          >
            Đi tới trang đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  if (invite.status === 'ACCEPTED') {
    return (
      <div className="w-full max-w-[500px] rounded-2xl bg-white border border-[#A7F3D0] shadow-sm p-6 sm:p-8 text-center space-y-4">
        <span className="inline-flex rounded-full bg-[#ECFDF5] px-3 py-1 text-[12px] font-bold text-[#047857]">
          Lời mời đã được chấp nhận
        </span>
        <h1 className="text-[22px] font-extrabold text-[#0F172A]">
          Bạn đã tham gia {invite.tenantName}
        </h1>
        <p className="text-[14px] text-[#475569]">
          Lời mời dành cho <strong>{invite.email}</strong> đã được kích hoạt
          trước đó. Hãy đăng nhập để mở bảng Lịch hôm nay.
        </p>
        <div className="pt-2">
          <Link
            href={`/login?email=${encodeURIComponent(invite.email)}`}
            className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  if (invite.status === 'EXPIRED' || !invite.existingAccountEligible) {
    return (
      <div
        role="alert"
        className="w-full max-w-[500px] rounded-2xl bg-white border border-[#FDE68A] shadow-sm p-6 sm:p-8 text-center space-y-4"
      >
        <span className="inline-flex rounded-full bg-[#FFFBEB] px-3 py-1 text-[12px] font-bold text-[#B45309]">
          {invite.status === 'EXPIRED'
            ? 'Lời mời đã hết hạn'
            : 'Không thể kích hoạt'}
        </span>
        <h1 className="text-[22px] font-extrabold text-[#0F172A]">
          {invite.status === 'EXPIRED'
            ? 'Liên kết mời nhân viên đã hết hạn'
            : 'Tài khoản chưa đủ điều kiện nhận lời mời'}
        </h1>
        <p className="text-[14px] text-[#475569]">
          {invite.status === 'EXPIRED'
            ? `Lời mời tham gia ${invite.tenantName} dành cho ${invite.email} đã hết hạn. Vui lòng liên hệ chủ cơ sở để bấm "Tạo lại link mới".`
            : invite.ineligibleReason ||
              'Tài khoản này không thể gắn làm nhân viên cho tổ chức này.'}
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white"
          >
            Về trang chủ ĐặtChỗ
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full h-[46px] rounded-xl px-3.5 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15';
  const passwordInputClass =
    'w-full h-[46px] rounded-xl pl-3.5 pr-11 border border-[#CBD5E1] bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden';

  return (
    <div className="w-full max-w-[500px] rounded-2xl bg-white border border-[#E2E8F0] shadow-lg shadow-[#0F172A]/[0.05] p-6 sm:p-8 space-y-5">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#329DD2]"
            aria-hidden="true"
          />
          Lời mời nhân viên · ĐặtChỗ
        </span>
        <h1 className="mt-3 text-[24px] font-extrabold tracking-[-0.02em] text-[#0F172A]">
          Tham gia đội ngũ {invite.tenantName}
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
          {invite.invitedByName
            ? `${invite.invitedByName} đã mời bạn làm nhân viên vận hành tại `
            : 'Bạn được mời làm nhân viên vận hành tại '}
          <strong className="text-[#0F172A]">{invite.tenantName}</strong>.
        </p>
      </div>

      {/* Invite Summary Box */}
      <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-[13px] space-y-1">
        <p className="text-[#64748B]">
          Email được mời:{' '}
          <strong className="text-[#0F172A] break-all">{invite.email}</strong>
        </p>
        <p className="text-[#64748B]">
          Vai trò cấp mới:{' '}
          <strong className="text-[#1E7EB0]">Nhân viên vận hành (STAFF)</strong>
        </p>
        <p className="text-[#64748B]">
          Hiệu lực đến:{' '}
          <strong className="text-[#0F172A]">
            {formatInstantVietnam(invite.expiresAt, 'Asia/Ho_Chi_Minh')}
          </strong>
        </p>
      </div>

      {invite.existingAccount && (
        <div
          role="status"
          className="rounded-xl border border-[#BAE6FD] bg-[#EAF6FC] px-4 py-3 text-[13px] text-[#0C4A6E]"
        >
          Email này đã có tài khoản ĐặtChỗ. Nhập{' '}
          <strong>mật khẩu hiện tại</strong> của bạn để xác minh chính chủ và
          kích hoạt quyền Nhân viên cho <strong>{invite.tenantName}</strong>.
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleAccept} noValidate className="space-y-4">
        {!invite.existingAccount && (
          <>
            <div>
              <label
                htmlFor="invite-fullname"
                className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
              >
                Họ và tên <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="invite-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Nguyễn Văn Lễ Tân"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="invite-phone"
                className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
              >
                Số điện thoại (tùy chọn)
              </label>
              <input
                id="invite-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="0912 345 678"
                className={inputClass}
              />
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="invite-password"
            className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
          >
            {invite.existingAccount
              ? 'Mật khẩu tài khoản hiện tại'
              : 'Tạo mật khẩu đăng nhập'}{' '}
            <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative">
            <input
              id="invite-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={
                invite.existingAccount ? 'current-password' : 'new-password'
              }
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={
                invite.existingAccount
                  ? 'Nhập mật khẩu đang dùng'
                  : 'Ít nhất 8 ký tự'
              }
              className={passwordInputClass}
            />
            <PasswordVisibilityToggle
              visible={showPassword}
              onToggle={() => setShowPassword(prev => !prev)}
            />
          </div>
        </div>

        {!invite.existingAccount && (
          <div>
            <label
              htmlFor="invite-confirm-password"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Nhập lại mật khẩu <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative">
              <input
                id="invite-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu vừa tạo"
                className={passwordInputClass}
              />
              <PasswordVisibilityToggle
                visible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(prev => !prev)}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[48px] rounded-xl bg-[#EB2F33] hover:bg-[#D12024] text-white text-[14px] font-bold shadow-md shadow-[#EB2F33]/25 transition-colors cursor-pointer disabled:opacity-60"
        >
          {isSubmitting
            ? 'Đang kích hoạt tài khoản...'
            : 'Chấp nhận lời mời & vào bảng quản lý'}
        </button>
      </form>
    </div>
  );
}
