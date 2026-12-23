'use client';

import { useState } from 'react';
import { ApiError } from '@/api/Fetcher';
import {
  ResourceResponse,
  ResourceTypeResponse,
} from '@/features/resource/types';
import {
  CreatePricingRulePayload,
  PricingRuleResponse,
} from '../types';
import {
  formatDaysSummary,
  formatRuleScopeLabel,
  formatVnd,
  toShortTime,
} from '../utils/pricingHelpers';
import { PricingRuleForm } from './PricingRuleForm';

interface PricingRulesSectionProps {
  resourceTypes: ResourceTypeResponse[];
  resources: ResourceResponse[];
  rules: PricingRuleResponse[];
  onCreateRule: (payload: CreatePricingRulePayload) => Promise<void>;
  onUpdateRule: (
    ruleId: string,
    payload: CreatePricingRulePayload,
  ) => Promise<void>;
  onDeleteRule: (ruleId: string) => Promise<void>;
}

export function PricingRulesSection({
  resourceTypes,
  resources,
  rules,
  onCreateRule,
  onUpdateRule,
  onDeleteRule,
}: PricingRulesSectionProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [editingRule, setEditingRule] = useState<PricingRuleResponse | null>(
    null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyRuleId, setBusyRuleId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleToggleActive = async (rule: PricingRuleResponse) => {
    setBusyRuleId(rule.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onUpdateRule(rule.id, {
        resourceTypeId: rule.resourceTypeId,
        resourceId: rule.resourceId,
        name: rule.name,
        daysOfWeek: rule.daysOfWeek,
        startTime: toShortTime(rule.startTime),
        endTime: toShortTime(rule.endTime),
        pricePerHour: rule.pricePerHour,
        priority: rule.priority,
        validFrom: rule.validFrom,
        validTo: rule.validTo,
        active: !rule.active,
      });
      setSuccessMsg(
        !rule.active
          ? `Đã kích hoạt quy tắc "${rule.name}".`
          : `Đã tạm tắt quy tắc "${rule.name}".`,
      );
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'Không thể cập nhật trạng thái quy tắc giá.',
      );
    } finally {
      setBusyRuleId(null);
    }
  };

  const handleDelete = async (ruleId: string) => {
    setBusyRuleId(ruleId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onDeleteRule(ruleId);
      setConfirmDeleteId(null);
      setSuccessMsg('Đã xóa quy tắc giá thành công.');
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'Không thể xóa quy tắc giá.',
      );
    } finally {
      setBusyRuleId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-extrabold text-[#0F172A]">
            Bảng giá theo khung giờ ({rules.length})
          </h3>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            Thiết lập đơn giá cho giờ thường, giờ vàng buổi tối, cuối tuần hoặc từng sân đặc biệt.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRule(null);
            setIsCreating(true);
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className="inline-flex h-[40px] items-center justify-center gap-2 rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 3.2V12.8M3.2 8H12.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>Thêm quy tắc giá</span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-[13px] font-semibold text-[#059669]"
        >
          {successMsg}
        </div>
      )}

      {isCreating && (
        <PricingRuleForm
          mode="create"
          resourceTypes={resourceTypes}
          resources={resources}
          onSubmitPayload={async payload => {
            await onCreateRule(payload);
            setIsCreating(false);
            setSuccessMsg(`Đã thêm quy tắc giá "${payload.name}".`);
          }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      {editingRule && (
        <PricingRuleForm
          key={editingRule.id}
          mode="edit"
          resourceTypes={resourceTypes}
          resources={resources}
          initialRule={editingRule}
          onSubmitPayload={async payload => {
            await onUpdateRule(editingRule.id, payload);
            setEditingRule(null);
            setSuccessMsg(`Đã cập nhật quy tắc giá "${payload.name}".`);
          }}
          onCancel={() => setEditingRule(null)}
        />
      )}

      {rules.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-7 text-center"
        >
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Chưa có quy tắc giá nào cho cơ sở này
          </p>
          <p className="mt-1 text-[13px] text-[#475569]">
            Hãy thêm ít nhất một khung giá (ví dụ: 06:00–17:00 giờ thường và 17:00–22:00 giờ vàng) để tính tiền tự động cho khách.
          </p>
        </div>
      ) : (
        <ul role="list" className="space-y-3">
          {rules.map(rule => {
            const isBusy = busyRuleId === rule.id;
            const isConfirming = confirmDeleteId === rule.id;
            return (
              <li
                key={rule.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-5 transition-all hover:border-[#329DD2]/45 hover:shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[15.5px] font-extrabold text-[#0F172A]">
                        {rule.name}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          rule.active
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {rule.active ? 'Đang áp dụng' : 'Tạm tắt'}
                      </span>
                      <span className="rounded-full bg-[#EAF6FC] px-2.5 py-0.5 text-[11px] font-bold text-[#1E7EB0]">
                        {formatRuleScopeLabel(rule)}
                      </span>
                      {rule.priority !== 0 && (
                        <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-bold text-[#475569]">
                          Ưu tiên {rule.priority}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#475569]">
                      <span className="font-bold text-[#0F172A]">
                        {toShortTime(rule.startTime)} – {toShortTime(rule.endTime)}
                      </span>
                      <span>{formatDaysSummary(rule.daysOfWeek)}</span>
                      {(rule.validFrom || rule.validTo) && (
                        <span className="text-[12px] text-[#64748B]">
                          Hiệu lực: {rule.validFrom ?? '...'} →{' '}
                          {rule.validTo ?? '...'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-left sm:text-right mr-1">
                      <span className="text-[17px] font-extrabold text-[#0F172A]">
                        {formatVnd(rule.pricePerHour)}
                      </span>
                      <span className="text-[12px] text-[#64748B]"> / giờ</span>
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(rule.id)}
                          className="h-[34px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-3 text-[12px] font-bold text-white cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-[34px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-[12px] font-semibold text-[#475569] cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleActive(rule)}
                          className="h-[34px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-3 text-[12px] font-semibold text-[#475569] cursor-pointer"
                        >
                          {rule.active ? 'Tạm tắt' : 'Bật'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setIsCreating(false);
                            setEditingRule(rule);
                            setErrorMsg(null);
                            setSuccessMsg(null);
                          }}
                          className="h-[34px] rounded-xl border border-[#329DD2]/35 bg-[#EAF6FC] hover:bg-[#D9EFFA] px-3 text-[12px] font-bold text-[#1E7EB0] cursor-pointer"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(rule.id)}
                          className="h-[34px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-3 text-[12px] font-semibold text-[#B91C1C] cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
