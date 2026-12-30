'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import { formatInstantVietnam } from '@/features/public-booking/utils/publicBookingHelpers';
import { customerFlagApi } from '../api/customerFlagApi';
import { CustomerFlagAction, CustomerFlagResponse } from '../types';
import { CustomerFlagBadge } from './CustomerFlagBadge';

interface CustomerFlagsPanelProps {
  timezone?: string;
}

type ActionFilter = 'ALL' | CustomerFlagAction;

export function CustomerFlagsPanel({
  timezone = 'Asia/Ho_Chi_Minh',
}: CustomerFlagsPanelProps) {
  const [flags, setFlags] = useState<CustomerFlagResponse[]>([]);
  const [actionFilter, setActionFilter] = useState<ActionFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit Form State
  const [showForm, setShowForm] = useState(false);
  const [editingFlag, setEditingFlag] = useState<CustomerFlagResponse | null>(
    null,
  );
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAction, setFormAction] =
    useState<CustomerFlagAction>('REQUIRE_DEPOSIT');
  const [formNoShowCount, setFormNoShowCount] = useState('1');
  const [formReason, setFormReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadFlags = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await customerFlagApi.listFlags({
        action: actionFilter === 'ALL' ? undefined : actionFilter,
        q: searchQuery,
      });
      setFlags(data);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách khách hàng lưu ý.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [actionFilter, searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFlags();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadFlags]);

  const openCreateForm = () => {
    setEditingFlag(null);
    setFormEmail('');
    setFormPhone('');
    setFormAction('REQUIRE_DEPOSIT');
    setFormNoShowCount('1');
    setFormReason('');
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (flag: CustomerFlagResponse) => {
    setEditingFlag(flag);
    setFormEmail(flag.email ?? '');
    setFormPhone(flag.phone ?? '');
    setFormAction(flag.action);
    setFormNoShowCount(String(flag.noShowCount));
    setFormReason(flag.reason ?? '');
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = formEmail.trim();
    const trimmedPhone = formPhone.trim();
    if (!trimmedEmail && !trimmedPhone) {
      setFormError('Vui lòng nhập ít nhất số điện thoại hoặc email khách hàng.');
      return;
    }

    const parsedCount = Number(formNoShowCount);
    if (!Number.isInteger(parsedCount) || parsedCount < 0) {
      setFormError('Số lần vắng mặt (no-show) phải là số nguyên không âm.');
      return;
    }

    setIsSaving(true);
    try {
      if (editingFlag) {
        await customerFlagApi.updateFlag(editingFlag.id, {
          email: trimmedEmail || undefined,
          phone: trimmedPhone || undefined,
          action: formAction,
          noShowCount: parsedCount,
          reason: formReason.trim() || undefined,
        });
        setFeedback('Đã cập nhật thông tin cờ khách hàng.');
      } else {
        await customerFlagApi.createFlag({
          email: trimmedEmail || undefined,
          phone: trimmedPhone || undefined,
          action: formAction,
          noShowCount: parsedCount,
          reason: formReason.trim() || undefined,
        });
        setFeedback('Đã thêm khách hàng vào danh sách lưu ý.');
      }
      setShowForm(false);
      setEditingFlag(null);
      await loadFlags();
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'Không thể lưu thông tin cờ khách hàng.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickToggleAction = async (flag: CustomerFlagResponse) => {
    const nextAction: CustomerFlagAction =
      flag.action === 'BLOCK' ? 'REQUIRE_DEPOSIT' : 'BLOCK';
    setBusyId(flag.id);
    setLoadError(null);
    try {
      await customerFlagApi.updateFlag(flag.id, {
        email: flag.email ?? undefined,
        phone: flag.phone ?? undefined,
        action: nextAction,
        noShowCount: flag.noShowCount,
        reason: flag.reason ?? undefined,
      });
      setFeedback(
        nextAction === 'BLOCK'
          ? 'Đã chuyển khách hàng sang trạng thái Chặn đặt sân.'
          : 'Đã chuyển khách hàng sang trạng thái Bắt buộc đặt cọc.',
      );
      await loadFlags();
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : 'Không thể đổi chính sách cờ.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (flagId: string) => {
    setBusyId(flagId);
    setLoadError(null);
    try {
      await customerFlagApi.deleteFlag(flagId);
      setConfirmDeleteId(null);
      setFeedback('Đã gỡ khách hàng khỏi danh sách lưu ý.');
      await loadFlags();
    } catch (err) {
      setLoadError(
        err instanceof ApiError ? err.message : 'Không thể gỡ cờ khách hàng.',
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Explanation */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-[660px]">
          <h3 className="text-[17px] font-extrabold text-[#0F172A]">
            Danh sách khách lưu ý &amp; chống No-show
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#475569]">
            Áp dụng riêng cho tổ chức của bạn: khách bị gắn{' '}
            <strong className="text-[#B45309]">Bắt buộc đặt cọc</strong> sẽ tự
            động yêu cầu cọc 50% (ngay cả khi sân đang để cọc 0%); khách bị gắn{' '}
            <strong className="text-[#B91C1C]">Chặn đặt sân</strong> sẽ bị từ
            chối tạo đơn mới.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="h-[42px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          + Thêm khách lưu ý
        </button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl bg-white border border-[#329DD2]/40 shadow-xs p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[15px] font-extrabold text-[#0F172A]">
              {editingFlag
                ? 'Cập nhật cờ khách hàng'
                : 'Thêm khách hàng vào danh sách lưu ý'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingFlag(null);
              }}
              className="text-[13px] font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Đóng
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B91C1C]"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="flag-phone"
                className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
              >
                Số điện thoại
              </label>
              <input
                id="flag-phone"
                type="tel"
                value={formPhone}
                onChange={e => setFormPhone(e.target.value)}
                placeholder="0912345678"
                className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
              />
            </div>

            <div>
              <label
                htmlFor="flag-email"
                className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
              >
                Email khách hàng
              </label>
              <input
                id="flag-email"
                type="email"
                value={formEmail}
                onChange={e => setFormEmail(e.target.value)}
                placeholder="khach@example.com"
                className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
              />
            </div>

            <div>
              <label
                htmlFor="flag-action"
                className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
              >
                Chính sách áp dụng
              </label>
              <select
                id="flag-action"
                value={formAction}
                onChange={e =>
                  setFormAction(e.target.value as CustomerFlagAction)
                }
                className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
              >
                <option value="REQUIRE_DEPOSIT">
                  Bắt buộc đặt cọc (REQUIRE_DEPOSIT)
                </option>
                <option value="BLOCK">Chặn đặt sân (BLOCK)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="flag-noshow-count"
                className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
              >
                Số lần không đến (No-show)
              </label>
              <input
                id="flag-noshow-count"
                type="number"
                min={0}
                value={formNoShowCount}
                onChange={e => setFormNoShowCount(e.target.value)}
                className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-bold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="flag-reason"
              className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
            >
              Lý do ghi chú (chỉ hiển thị nội bộ)
            </label>
            <input
              id="flag-reason"
              type="text"
              maxLength={500}
              value={formReason}
              onChange={e => setFormReason(e.target.value)}
              placeholder="VD: Đặt khung giờ vàng nhưng không đến sân 2 lần, không liên lạc được"
              className="w-full h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingFlag(null);
              }}
              className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-4 text-[13px] font-semibold text-[#475569] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white cursor-pointer disabled:opacity-60"
            >
              {isSaving
                ? 'Đang lưu...'
                : editingFlag
                  ? 'Lưu thay đổi'
                  : 'Gắn cờ khách hàng'}
            </button>
          </div>
        </form>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#047857]"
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

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-1 gap-1">
          {(
            [
              { id: 'ALL', label: 'Tất cả' },
              { id: 'REQUIRE_DEPOSIT', label: 'Bắt buộc cọc' },
              { id: 'BLOCK', label: 'Đang chặn' },
            ] as Array<{ id: ActionFilter; label: string }>
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActionFilter(tab.id)}
              className={`h-[34px] rounded-lg px-3 text-[12.5px] font-bold transition-colors cursor-pointer ${
                actionFilter === tab.id
                  ? 'bg-[#329DD2] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Tìm khách lưu ý theo SĐT, email hoặc lý do"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Tìm theo SĐT, email hoặc lý do..."
          className="w-full sm:w-[280px] h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
        />
      </div>

      {/* List Content */}
      {isLoading ? (
        <div
          role="status"
          aria-busy="true"
          className="space-y-2.5"
        >
          {[0, 1, 2].map(idx => (
            <div
              key={idx}
              className="h-20 rounded-xl bg-[#F1F5F9] animate-pulse"
            />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-5 text-center space-y-2.5"
        >
          <p className="text-[13.5px] font-bold text-[#B91C1C]">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadFlags()}
            className="h-[36px] rounded-xl bg-[#329DD2] px-4 text-[13px] font-bold text-white cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : flags.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center space-y-2"
        >
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Chưa có khách hàng nào trong danh sách lưu ý
          </p>
          <p className="text-[13px] text-[#64748B]">
            Khi bạn đánh dấu đơn là <strong>Không đến (No-show)</strong> trên
            Lịch hôm nay hoặc thêm thủ công tại đây, khách hàng sẽ xuất hiện ở
            danh sách này.
          </p>
        </div>
      ) : (
        <ul role="list" className="space-y-3">
          {flags.map(flag => (
            <li
              key={flag.id}
              className="rounded-2xl bg-white border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CustomerFlagBadge
                    action={flag.action}
                    noShowCount={flag.noShowCount}
                  />
                  <span className="text-[11.5px] text-[#64748B]">
                    Cập nhật: {formatInstantVietnam(flag.updatedAt, timezone)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] font-bold text-[#0F172A]">
                  {flag.phone && <span>SĐT: {flag.phone}</span>}
                  {flag.email && (
                    <span className="text-[#1E7EB0] break-all">
                      {flag.email}
                    </span>
                  )}
                </div>

                {flag.reason && (
                  <p className="text-[13px] text-[#475569]">{flag.reason}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyId === flag.id}
                  onClick={() => void handleQuickToggleAction(flag)}
                  className="h-[34px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] px-3 text-[12px] font-bold text-[#0F172A] cursor-pointer disabled:opacity-60"
                >
                  {flag.action === 'BLOCK' ? 'Đổi sang Ép cọc' : 'Nâng lên Chặn'}
                </button>

                <button
                  type="button"
                  disabled={busyId === flag.id}
                  onClick={() => openEditForm(flag)}
                  className="h-[34px] rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3 text-[12px] font-bold text-[#1E7EB0] cursor-pointer"
                >
                  Sửa
                </button>

                {confirmDeleteId === flag.id ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === flag.id}
                      onClick={() => void handleDelete(flag.id)}
                      className="h-[34px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 text-[12px] font-bold text-white cursor-pointer disabled:opacity-60"
                    >
                      Xác nhận gỡ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-[34px] rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-semibold text-[#475569] cursor-pointer"
                    >
                      Hủy
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(flag.id)}
                    className="h-[34px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#B91C1C] cursor-pointer"
                  >
                    Gỡ cờ
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
