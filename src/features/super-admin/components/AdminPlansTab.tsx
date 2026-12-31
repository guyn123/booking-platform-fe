'use client';

import { FormEvent, useState } from 'react';
import clsx from 'clsx';
import { ApiError } from '@/api/Fetcher';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { superAdminApi } from '../api/adminApi';
import { AdminPlanItem } from '../types';
import { formatAdminDate } from '../utils/adminFormatters';

interface AdminPlansTabProps {
  plans: AdminPlanItem[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
}

interface PlanFormState {
  mode: 'create' | 'edit';
  code: string;
  name: string;
  maxResources: string;
  hasReports: boolean;
  priceVndPerMonth: string;
  active: boolean;
}

const EMPTY_FORM: PlanFormState = {
  mode: 'create',
  code: '',
  name: '',
  maxResources: '15',
  hasReports: true,
  priceVndPerMonth: '299000',
  active: true,
};

export function AdminPlansTab({
  plans,
  isLoading,
  onRefresh,
}: AdminPlansTabProps) {
  const [formState, setFormState] = useState<PlanFormState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openCreateModal = () => {
    setErrorMsg(null);
    setFormState({ ...EMPTY_FORM });
  };

  const openEditModal = (plan: AdminPlanItem) => {
    setErrorMsg(null);
    setFormState({
      mode: 'edit',
      code: plan.code,
      name: plan.name,
      maxResources: plan.maxResources === null ? '' : String(plan.maxResources),
      hasReports: plan.hasReports,
      priceVndPerMonth: String(plan.priceVndPerMonth),
      active: plan.active,
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!formState) return;
    setErrorMsg(null);

    const parsedMax =
      formState.maxResources.trim() === ''
        ? null
        : Number(formState.maxResources);
    if (parsedMax !== null && (!Number.isInteger(parsedMax) || parsedMax < 1)) {
      setErrorMsg(
        'Giới hạn tài nguyên phải là số nguyên dương hoặc để trống (không giới hạn).',
      );
      return;
    }

    const parsedPrice = Number(formState.priceVndPerMonth);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMsg('Giá gói mỗi tháng phải từ 0 VNĐ trở lên.');
      return;
    }

    setSubmitting(true);
    try {
      if (formState.mode === 'create') {
        await superAdminApi.createPlan({
          code: formState.code.trim().toUpperCase(),
          name: formState.name.trim(),
          maxResources: parsedMax,
          hasReports: formState.hasReports,
          priceVndPerMonth: Math.round(parsedPrice),
          active: formState.active,
        });
        setFeedback(`Đã tạo gói dịch vụ ${formState.code.trim().toUpperCase()}.`);
      } else {
        await superAdminApi.updatePlan(formState.code, {
          name: formState.name.trim(),
          maxResources: parsedMax,
          hasReports: formState.hasReports,
          priceVndPerMonth: Math.round(parsedPrice),
          active: formState.active,
        });
        setFeedback(`Đã cập nhật gói dịch vụ ${formState.code}.`);
      }
      setFormState(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Không thể lưu gói dịch vụ lúc này.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="admin-plans-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="admin-plans-heading"
            className="text-[18px] font-extrabold text-[#0F172A]"
          >
            Quản lý gói dịch vụ (Subscription Plans)
          </h2>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Thiết lập giới hạn tài nguyên ({' '}
            <code className="text-[12px] bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              max_resources
            </code>
            ), quyền báo cáo thống kê (
            <code className="text-[12px] bg-[#F1F5F9] px-1.5 py-0.5 rounded">
              has_reports
            </code>
            ) và đơn giá hàng tháng.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-[40px] shrink-0 items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          + Tạo gói mới
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-[13.5px] font-medium text-[#047857] flex items-center justify-between gap-3"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[12px] font-bold underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="status">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse"
            />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-[15px] font-bold text-[#0F172A]">
            Chưa có gói dịch vụ nào
          </p>
          <p className="text-[13.5px] text-[#64748B] mt-1">
            Tạo gói đầu tiên để chủ cơ sở có thể đăng ký và nâng cấp.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map(plan => (
            <article
              key={plan.code}
              className={clsx(
                'rounded-2xl border bg-white p-5 flex flex-col justify-between gap-4 transition-colors',
                plan.active
                  ? 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] opacity-80',
              )}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-[#0F172A] px-2.5 py-0.5 text-[11.5px] font-extrabold tracking-wide text-white">
                        {plan.code}
                      </span>
                      {!plan.active && (
                        <span className="inline-flex items-center rounded-full bg-[#F1F5F9] border border-[#CBD5E1] px-2 py-0.5 text-[11px] font-bold text-[#475569]">
                          Tạm ngưng
                        </span>
                      )}
                    </div>
                    <h3 className="text-[16px] font-extrabold text-[#0F172A] mt-2">
                      {plan.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(plan)}
                    className="rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-3 py-1.5 text-[12.5px] font-bold text-[#334155] cursor-pointer"
                  >
                    Chỉnh sửa
                  </button>
                </div>

                <div className="pt-1">
                  <p className="text-[22px] font-extrabold text-[#0F172A] tabular-nums">
                    {plan.priceVndPerMonth === 0
                      ? 'Miễn phí'
                      : `${formatVnd(plan.priceVndPerMonth)}`}
                    {plan.priceVndPerMonth > 0 && (
                      <span className="text-[13px] font-medium text-[#64748B]">
                        {' '}
                        / tháng
                      </span>
                    )}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F1F5F9] text-[13px]">
                  <div>
                    <dt className="text-[#64748B] text-[12px]">
                      Giới hạn sân/phòng
                    </dt>
                    <dd className="font-bold text-[#0F172A] mt-0.5">
                      {plan.maxResources === null
                        ? 'Không giới hạn'
                        : `${plan.maxResources} tài nguyên`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B] text-[12px]">
                      Báo cáo thống kê
                    </dt>
                    <dd className="mt-0.5">
                      <span
                        className={clsx(
                          'inline-flex items-center rounded-full px-2 py-0.5 text-[11.5px] font-bold',
                          plan.hasReports
                            ? 'bg-[#EAF6FC] text-[#1E7EB0]'
                            : 'bg-[#F1F5F9] text-[#64748B]',
                        )}
                      >
                        {plan.hasReports ? 'Bao gồm' : 'Không gồm'}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9] text-[12.5px] text-[#64748B]">
                <span>
                  Đang dùng:{' '}
                  <strong className="text-[#0F172A] tabular-nums">
                    {plan.tenantCount}
                  </strong>{' '}
                  tổ chức
                </span>
                <span>Tạo {formatAdminDate(plan.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {formState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4"
        >
          <div className="w-full max-w-[500px] rounded-2xl bg-white border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3
                id="plan-modal-title"
                className="text-[16px] font-extrabold text-[#0F172A]"
              >
                {formState.mode === 'create'
                  ? 'Tạo gói dịch vụ mới'
                  : `Chỉnh sửa gói ${formState.code}`}
              </h3>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Đóng hộp thoại"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="plan-code"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Mã gói (chữ in hoa, số, gạch dưới)
                </label>
                <input
                  id="plan-code"
                  type="text"
                  required
                  disabled={formState.mode === 'edit'}
                  value={formState.code}
                  onChange={e =>
                    setFormState({
                      ...formState,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="VD: STARTER, PRO, ENTERPRISE"
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                />
              </div>

              <div>
                <label
                  htmlFor="plan-name"
                  className="block text-[13px] font-bold text-[#334155] mb-1"
                >
                  Tên hiển thị
                </label>
                <input
                  id="plan-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={e =>
                    setFormState({ ...formState, name: e.target.value })
                  }
                  placeholder="VD: Chuyên nghiệp"
                  className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="plan-max-resources"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Tối đa sân/phòng hoạt động
                  </label>
                  <input
                    id="plan-max-resources"
                    type="number"
                    min={1}
                    value={formState.maxResources}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        maxResources: e.target.value,
                      })
                    }
                    placeholder="Để trống = Không giới hạn"
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="plan-price"
                    className="block text-[13px] font-bold text-[#334155] mb-1"
                  >
                    Giá gói / tháng (VNĐ)
                  </label>
                  <input
                    id="plan-price"
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={formState.priceVndPerMonth}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        priceVndPerMonth: e.target.value,
                      })
                    }
                    className="w-full h-[40px] rounded-xl border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <label className="inline-flex items-center gap-2.5 text-[13.5px] font-semibold text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.hasReports}
                    onChange={e =>
                      setFormState({
                        ...formState,
                        hasReports: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#329DD2]"
                  />
                  Mở khóa tính năng Báo cáo doanh thu & công suất (
                  <code className="text-[12px] bg-[#F1F5F9] px-1 py-0.5 rounded">
                    has_reports
                  </code>
                  )
                </label>

                <label
                  className={clsx(
                    'inline-flex items-center gap-2.5 text-[13.5px] font-semibold',
                    formState.mode === 'edit' && formState.code === 'FREE'
                      ? 'text-[#94A3B8] cursor-not-allowed'
                      : 'text-[#334155] cursor-pointer',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={formState.active}
                    disabled={
                      formState.mode === 'edit' && formState.code === 'FREE'
                    }
                    onChange={e =>
                      setFormState({ ...formState, active: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#329DD2]"
                  />
                  Đang mở bán / cho phép gán gói mới
                  {formState.mode === 'edit' && formState.code === 'FREE' && (
                    <span className="text-[12px] font-normal">
                      (Gói FREE mặc định luôn hoạt động)
                    </span>
                  )}
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setFormState(null)}
                  className="h-[40px] rounded-xl border border-[#E2E8F0] px-4 text-[13.5px] font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu gói dịch vụ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
