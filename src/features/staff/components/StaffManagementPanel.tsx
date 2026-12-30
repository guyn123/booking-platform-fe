'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import { formatInstantVietnam } from '@/features/public-booking/utils/publicBookingHelpers';
import { EAccountRole } from '@/types/common';
import { ownerStaffApi } from '../api/staffApi';
import {
  CreatedStaffInvitationResponse,
  StaffInvitationStatus,
  StaffMemberResponse,
  StaffOverviewResponse,
} from '../types';

interface StaffManagementPanelProps {
  timezone?: string;
}

function getInvitationStatusBadge(status: StaffInvitationStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'ACCEPTED':
      return {
        label: 'Đã tham gia',
        classes: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
      };
    case 'EXPIRED':
      return {
        label: 'Hết hạn',
        classes: 'bg-[#F1F5F9] text-[#64748B] border-[#CBD5E1]',
      };
    default:
      return {
        label: 'Đang chờ nhận',
        classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
      };
  }
}

export function StaffManagementPanel({
  timezone = 'Asia/Ho_Chi_Minh',
}: StaffManagementPanelProps) {
  const [overview, setOverview] = useState<StaffOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [expiresInHours, setExpiresInHours] = useState('168');
  const [isInviting, setIsInviting] = useState(false);
  const [latestInvite, setLatestInvite] =
    useState<CreatedStaffInvitationResponse | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Inline confirmation & busy states
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmRemoveUserId, setConfirmRemoveUserId] = useState<string | null>(
    null,
  );
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await ownerStaffApi.getOverview();
      setOverview(data);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách nhân sự của tổ chức.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const buildFullInviteUrl = (invitePath: string) => {
    if (typeof window === 'undefined') return invitePath;
    return `${window.location.origin}${invitePath}`;
  };

  const handleCopyInviteLink = async (invitePath: string) => {
    try {
      await navigator.clipboard.writeText(buildFullInviteUrl(invitePath));
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setFeedback(null);

    const trimmedEmail = inviteEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setActionError('Vui lòng nhập email nhân viên đúng định dạng.');
      return;
    }

    setIsInviting(true);
    try {
      const created = await ownerStaffApi.createInvitation({
        email: trimmedEmail,
        expiresInHours: Number(expiresInHours) || 168,
      });
      setLatestInvite(created);
      setCopiedLink(false);
      setInviteEmail('');
      setFeedback(
        `Đã tạo lời mời nhân viên cho ${created.invitation.email}. Sao chép liên kết bên dưới để gửi cho nhân viên.`,
      );
      await loadOverview();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể tạo lời mời nhân viên lúc này.',
      );
    } finally {
      setIsInviting(false);
    }
  };

  const handleResendInvitation = async (invitationId: string) => {
    setActionError(null);
    setFeedback(null);
    setBusyKey(`resend-${invitationId}`);
    try {
      const resent = await ownerStaffApi.resendInvitation(invitationId);
      setLatestInvite(resent);
      setCopiedLink(false);
      setFeedback(
        `Đã tạo lại liên kết mời mới cho ${resent.invitation.email} (liên kết cũ đã bị vô hiệu hóa).`,
      );
      await loadOverview();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể tạo lại liên kết lời mời.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    setActionError(null);
    setFeedback(null);
    setBusyKey(`revoke-${invitationId}`);
    try {
      await ownerStaffApi.revokeInvitation(invitationId);
      setConfirmRevokeId(null);
      if (latestInvite?.invitation.id === invitationId) {
        setLatestInvite(null);
      }
      setFeedback('Đã thu hồi lời mời nhân viên.');
      await loadOverview();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể thu hồi lời mời nhân viên.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleStaffStatus = async (member: StaffMemberResponse) => {
    const nextStatus = member.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED';
    setActionError(null);
    setFeedback(null);
    setBusyKey(`status-${member.id}`);
    try {
      await ownerStaffApi.updateStaffStatus(member.id, nextStatus);
      setFeedback(
        nextStatus === 'LOCKED'
          ? `Đã khóa tài khoản nhân viên ${member.fullName}.`
          : `Đã mở khóa tài khoản nhân viên ${member.fullName}.`,
      );
      await loadOverview();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể cập nhật trạng thái nhân viên.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveStaff = async (member: StaffMemberResponse) => {
    setActionError(null);
    setFeedback(null);
    setBusyKey(`remove-${member.id}`);
    try {
      await ownerStaffApi.removeStaffMember(member.id);
      setConfirmRemoveUserId(null);
      setFeedback(
        `Đã gỡ ${member.fullName} khỏi danh sách nhân viên tổ chức.`,
      );
      await loadOverview();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể gỡ nhân viên khỏi tổ chức.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải danh sách nhân sự"
        className="space-y-4"
      >
        <div className="h-32 rounded-2xl bg-[#F1F5F9] animate-pulse" />
        <div className="h-44 rounded-2xl bg-[#F1F5F9] animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 space-y-3"
      >
        <p className="text-[14px] font-bold text-[#B91C1C]">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="h-[38px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const members = overview?.members ?? [];
  const invitations = overview?.invitations ?? [];
  const staffCount = members.filter(m => m.role === EAccountRole.STAFF).length;
  const pendingInvitesCount = invitations.filter(
    i => i.status === 'PENDING',
  ).length;

  return (
    <div className="space-y-6">
      {/* Scope & RBAC Explainer */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[680px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-[#EAF6FC] px-3 py-0.5 text-[11.5px] font-bold text-[#1E7EB0]">
              {staffCount} nhân viên
            </span>
            <span className="inline-flex rounded-full bg-[#FFFBEB] border border-[#FDE68A] px-3 py-0.5 text-[11.5px] font-bold text-[#B45309]">
              {pendingInvitesCount} lời mời đang chờ
            </span>
          </div>
          <h3 className="mt-2 text-[17px] font-extrabold text-[#0F172A]">
            Quản lý nhân sự &amp; phân quyền vận hành
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
            Nhân viên (<strong>STAFF</strong>) được xem{' '}
            <strong>Lịch hôm nay</strong>, đặt hộ tại quầy, check-in, thu/hoàn
            tiền và quản lý <strong>Khách lưu ý</strong> — nhưng{' '}
            <strong className="text-[#0F172A]">không có quyền</strong> sửa giá,
            tài khoản ngân hàng VietQR, xóa cơ sở hay mời/xóa nhân sự.
          </p>
        </div>
      </div>

      {/* Invite Form */}
      <form
        onSubmit={handleCreateInvitation}
        noValidate
        className="rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-4"
      >
        <div>
          <h4 className="text-[15px] font-extrabold text-[#0F172A]">
            Mời nhân viên mới
          </h4>
          <p className="mt-0.5 text-[12.5px] text-[#64748B]">
            Nhập email nhân viên để tạo liên kết tham gia một lần. Nếu email chưa
            có tài khoản, nhân viên sẽ tự đặt mật khẩu; nếu đã có tài khoản khách
            ĐặtChỗ, chỉ cần nhập mật khẩu hiện tại để nâng quyền lên Nhân viên.
          </p>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B91C1C]"
          >
            {actionError}
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#047857]"
          >
            <span>{feedback}</span>
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setFeedback(null)}
              className="text-[16px] font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px_auto] gap-3 items-end">
          <div>
            <label
              htmlFor="staff-invite-email"
              className="block text-[12.5px] font-semibold text-[#0F172A] mb-1.5"
            >
              Email nhân viên <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="staff-invite-email"
              type="email"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="letan@sanbong.vn"
              className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#329DD2] focus:ring-4 focus:ring-[#329DD2]/15"
            />
          </div>

          <div>
            <label
              htmlFor="staff-invite-expiry"
              className="block text-[12.5px] font-semibold text-[#0F172A] mb-1.5"
            >
              Hiệu lực lời mời
            </label>
            <select
              id="staff-invite-expiry"
              value={expiresInHours}
              onChange={e => setExpiresInHours(e.target.value)}
              className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
            >
              <option value="24">24 giờ</option>
              <option value="72">3 ngày</option>
              <option value="168">7 ngày (mặc định)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isInviting}
            className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isInviting ? 'Đang tạo...' : '+ Gửi lời mời'}
          </button>
        </div>

        {/* One-time Invite Link Callout */}
        {latestInvite && (
          <div className="rounded-xl border border-[#BAE6FD] bg-[#EAF6FC]/85 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold text-[#0C4A6E]">
                Liên kết mời cho {latestInvite.invitation.email}
              </p>
              <span className="text-[11.5px] font-semibold text-[#1E7EB0]">
                Hiển thị một lần để bảo mật
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <code className="flex-1 rounded-lg bg-white border border-[#BAE6FD] px-3 py-2 text-[12px] font-mono text-[#0F172A] break-all">
                {buildFullInviteUrl(latestInvite.invitePath)}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyInviteLink(latestInvite.invitePath)}
                className="h-[38px] shrink-0 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[12.5px] font-bold text-white cursor-pointer"
              >
                {copiedLink ? 'Đã sao chép!' : 'Sao chép liên kết'}
              </button>
            </div>
            <p className="text-[12px] text-[#0369A1]">
              Gửi đường dẫn này qua Zalo/Email cho nhân viên. Hết hạn lúc{' '}
              <strong>
                {formatInstantVietnam(
                  latestInvite.invitation.expiresAt,
                  timezone,
                )}
              </strong>
              .
            </p>
          </div>
        )}
      </form>

      {/* Active Team Members */}
      <div className="space-y-3">
        <h4 className="text-[14px] font-extrabold uppercase tracking-wider text-[#64748B]">
          Thành viên tổ chức ({members.length})
        </h4>

        <ul role="list" className="space-y-2.5">
          {members.map(member => {
            const isStaffRow = member.role === EAccountRole.STAFF;
            const isLocked = member.status === 'LOCKED';

            return (
              <li
                key={member.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-extrabold text-[#0F172A]">
                      {member.fullName}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isStaffRow
                          ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                          : 'bg-[#0F172A] text-white'
                      }`}
                    >
                      {isStaffRow ? 'Nhân viên (STAFF)' : 'Chủ cơ sở (OWNER)'}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        isLocked
                          ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                          : 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                      }`}
                    >
                      {isLocked ? 'Đã khóa' : 'Đang hoạt động'}
                    </span>
                  </div>

                  <p className="text-[13px] text-[#475569] break-all">
                    {member.email}
                    {member.phone ? ` · ${member.phone}` : ''}
                  </p>

                  <p className="text-[11.5px] text-[#64748B]">
                    Tham gia:{' '}
                    {formatInstantVietnam(member.createdAt, timezone)}
                    {member.lastLoginAt
                      ? ` · Đăng nhập gần nhất: ${formatInstantVietnam(member.lastLoginAt, timezone)}`
                      : ''}
                  </p>
                </div>

                {isStaffRow && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => void handleToggleStaffStatus(member)}
                      className={`h-[34px] rounded-xl border px-3 text-[12px] font-bold cursor-pointer disabled:opacity-60 ${
                        isLocked
                          ? 'border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#047857]'
                          : 'border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {busyKey === `status-${member.id}`
                        ? 'Đang xử lý...'
                        : isLocked
                          ? 'Mở khóa'
                          : 'Khóa tài khoản'}
                    </button>

                    {confirmRemoveUserId === member.id ? (
                      <>
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => void handleRemoveStaff(member)}
                          className="h-[34px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 text-[12px] font-bold text-white cursor-pointer disabled:opacity-60"
                        >
                          {busyKey === `remove-${member.id}`
                            ? 'Đang gỡ...'
                            : 'Xác nhận gỡ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveUserId(null)}
                          className="h-[34px] rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-[#475569] cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() => setConfirmRemoveUserId(member.id)}
                        className="h-[34px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#B91C1C] cursor-pointer disabled:opacity-60"
                      >
                        Gỡ khỏi tổ chức
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Invitations History */}
      <div className="space-y-3">
        <h4 className="text-[14px] font-extrabold uppercase tracking-wider text-[#64748B]">
          Lời mời nhân viên ({invitations.length})
        </h4>

        {invitations.length === 0 ? (
          <div
            role="status"
            className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-[13px] text-[#64748B]"
          >
            Chưa có lời mời nhân viên nào. Nhập email ở biểu mẫu phía trên để mời
            nhân viên lễ tân hoặc quản lý ca.
          </div>
        ) : (
          <ul role="list" className="space-y-2.5">
            {invitations.map(inv => {
              const badge = getInvitationStatusBadge(inv.status);
              const canManageInvite = inv.status !== 'ACCEPTED';

              return (
                <li
                  key={inv.id}
                  className="rounded-2xl bg-white border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-extrabold text-[#0F172A] break-all">
                        {inv.email}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#64748B]">
                      {inv.invitedByName ? `Mời bởi ${inv.invitedByName} · ` : ''}
                      {inv.acceptedAt
                        ? `Đã chấp nhận lúc ${formatInstantVietnam(inv.acceptedAt, timezone)}`
                        : `Hết hạn lúc ${formatInstantVietnam(inv.expiresAt, timezone)}`}
                    </p>
                  </div>

                  {canManageInvite && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() => void handleResendInvitation(inv.id)}
                        className="h-[34px] rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3 text-[12px] font-bold text-[#1E7EB0] cursor-pointer disabled:opacity-60"
                      >
                        {busyKey === `resend-${inv.id}`
                          ? 'Đang tạo lại...'
                          : 'Tạo lại link mới'}
                      </button>

                      {confirmRevokeId === inv.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => void handleRevokeInvitation(inv.id)}
                            className="h-[34px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 text-[12px] font-bold text-white cursor-pointer disabled:opacity-60"
                          >
                            Xác nhận thu hồi
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRevokeId(null)}
                            className="h-[34px] rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-[#475569] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => setConfirmRevokeId(inv.id)}
                          className="h-[34px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#B91C1C] cursor-pointer disabled:opacity-60"
                        >
                          Thu hồi
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
