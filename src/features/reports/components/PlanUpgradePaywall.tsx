'use client';

import clsx from 'clsx';
import { formatVnd } from '@/features/pricing-policy/utils/pricingHelpers';
import { OwnerPlanOverviewResponse } from '../types';

interface PlanUpgradePaywallProps {
  planOverview: OwnerPlanOverviewResponse;
}

const REPORT_HIGHLIGHTS = [
  'Thống kê doanh thu thực thu theo ngày từ VietQR, tiền mặt và VNPay',
  'Đo tỷ lệ lấp đầy từng sân/phòng so với tổng giờ mở cửa thực tế',
  'Phân tích khung giờ cao điểm để thiết lập bảng giá giờ vàng chuẩn xác',
  'Theo dõi tỷ lệ hủy lịch, no-show và so sánh nguồn đặt Online vs Tại quầy',
];

export function PlanUpgradePaywall({ planOverview }: PlanUpgradePaywallProps) {
  const { currentPlan, usage, availablePlans } = planOverview;
  const usagePct =
    usage.maxResources && usage.maxResources > 0
      ? Math.min(100, Math.round((usage.activeResources / usage.maxResources) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Locked Feature Banner */}
      <div className="rounded-2xl border border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] via-white to-[#EAF6FC] p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[620px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1 text-[11.5px] font-bold text-[#B45309]">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5.5 7V5C5.5 3.6 6.6 2.5 8 2.5C9.4 2.5 10.5 3.6 10.5 5V7" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              Gói {currentPlan.name} chưa mở khóa Báo cáo thống kê
            </span>
            <h3 className="mt-3 text-[20px] sm:text-[22px] font-extrabold text-[#0F172A]">
              Nâng cấp gói để mở bảng điều khiển Báo cáo Kinh doanh
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
              Tổ chức của bạn hiện đang sử dụng gói <strong>{currentPlan.name}</strong> ({currentPlan.code}) với quyền <code className="rounded bg-white px-1.5 py-0.5 text-[12px] font-bold text-[#B45309] border border-[#E2E8F0]">has_reports = false</code>. Nâng cấp lên gói có báo cáo để theo dõi doanh thu thực thu và công suất sân theo thời gian thực.
            </p>
          </div>

          {/* Resource Quota Card from v_tenant_resource_usage */}
          <div className="w-full sm:w-[240px] rounded-xl bg-white border border-[#E2E8F0] p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Hạn mức sân / phòng hiện tại
            </p>
            <p className="mt-1 text-[20px] font-extrabold text-[#0F172A]">
              {usage.activeResources}
              <span className="text-[13.5px] font-semibold text-[#64748B]">
                {' '}
                / {usage.maxResources == null ? 'Không giới hạn' : `${usage.maxResources} sân`}
              </span>
            </p>
            {usage.maxResources != null && (
              <div className="mt-2 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#329DD2] transition-all"
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            )}
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13.5px] text-[#334155]">
          {REPORT_HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#329DD2]/15 text-[#1E7EB0] font-bold text-[11px]">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Plan Comparison Catalog from DB */}
      {availablePlans.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[15px] font-extrabold text-[#0F172A]">
              So sánh các gói dịch vụ ĐặtChỗ
            </h4>
            <span className="text-[12.5px] text-[#64748B]">
              Liên hệ quản trị viên hệ thống để chuyển gói ngay trong 1 phút
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availablePlans.map((plan) => {
              const isCurrent = plan.code === currentPlan.code;
              const isRecommended = !isCurrent && plan.hasReports;
              return (
                <article
                  key={plan.code}
                  className={clsx(
                    'rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all',
                    isRecommended
                      ? 'border-[#329DD2] bg-white shadow-sm ring-1 ring-[#329DD2]/20'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]/60',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-extrabold text-[#0F172A]">
                        {plan.name}
                      </span>
                      {isCurrent ? (
                        <span className="rounded-full bg-[#EAF6FC] px-2.5 py-0.5 text-[11px] font-bold text-[#1E7EB0]">
                          Đang dùng
                        </span>
                      ) : plan.hasReports ? (
                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
                          Có báo cáo
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-[22px] font-extrabold text-[#0F172A]">
                      {plan.priceVndPerMonth === 0
                        ? 'Miễn phí'
                        : formatVnd(plan.priceVndPerMonth)}
                      {plan.priceVndPerMonth > 0 && (
                        <span className="text-[12.5px] font-medium text-[#64748B]">
                          {' '}
                          / tháng
                        </span>
                      )}
                    </p>

                    <ul className="mt-4 space-y-2 text-[13px] text-[#475569]">
                      <li className="flex items-center gap-2">
                        <span className="text-[#10B981] font-bold">✓</span>
                        <span>
                          {plan.maxResources == null
                            ? 'Không giới hạn số sân/phòng'
                            : `Tối đa ${plan.maxResources} sân/phòng hoạt động`}
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span
                          className={
                            plan.hasReports
                              ? 'text-[#10B981] font-bold'
                              : 'text-[#94A3B8] font-bold'
                          }
                        >
                          {plan.hasReports ? '✓' : '—'}
                        </span>
                        <span
                          className={
                            plan.hasReports
                              ? 'font-semibold text-[#0F172A]'
                              : 'text-[#94A3B8]'
                          }
                        >
                          Báo cáo doanh thu &amp; tỷ lệ lấp đầy
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0]">
                    {isCurrent ? (
                      <span className="inline-flex h-[38px] w-full items-center justify-center rounded-xl bg-[#E2E8F0]/70 text-[12.5px] font-bold text-[#475569]">
                        Gói hiện tại của bạn
                      </span>
                    ) : (
                      <a
                        href={`mailto:hello@datcho.vn?subject=Yeu%20cau%20nang%20cap%20goi%20${encodeURIComponent(plan.code)}`}
                        className={clsx(
                          'inline-flex h-[38px] w-full items-center justify-center rounded-xl text-[12.5px] font-bold transition-colors',
                          plan.hasReports
                            ? 'bg-[#329DD2] hover:bg-[#1E7EB0] text-white'
                            : 'border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A]',
                        )}
                      >
                        Liên hệ nâng cấp gói {plan.name}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
