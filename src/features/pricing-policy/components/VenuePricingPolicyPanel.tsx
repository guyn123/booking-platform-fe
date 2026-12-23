'use client';

import { useCallback, useEffect, useState } from 'react';
import { resourceApi, resourceTypeApi } from '@/features/resource/api/resourceApi';
import {
  ResourceResponse,
  ResourceTypeResponse,
} from '@/features/resource/types';
import { bookingPolicyApi, pricingRuleApi } from '../api/pricingPolicyApi';
import {
  BookingPolicyResponse,
  CreatePricingRulePayload,
  PricingRuleResponse,
  UpsertBookingPolicyPayload,
} from '../types';
import { BookingPolicyEditor } from './BookingPolicyEditor';
import { PricePreviewCard } from './PricePreviewCard';
import { PricingRulesSection } from './PricingRulesSection';

type PricingPolicySubTab = 'pricing' | 'policy';

interface VenuePricingPolicyPanelProps {
  venueId: string;
}

function sortPricingRules(rules: PricingRuleResponse[]): PricingRuleResponse[] {
  return [...rules].sort(
    (a, b) =>
      b.priority - a.priority ||
      a.startTime.localeCompare(b.startTime) ||
      a.name.localeCompare(b.name),
  );
}

export function VenuePricingPolicyPanel({
  venueId,
}: VenuePricingPolicyPanelProps) {
  const [subTab, setSubTab] = useState<PricingPolicySubTab>('pricing');
  const [resourceTypes, setResourceTypes] = useState<ResourceTypeResponse[]>([]);
  const [resources, setResources] = useState<ResourceResponse[]>([]);
  const [policies, setPolicies] = useState<BookingPolicyResponse[]>([]);
  const [rules, setRules] = useState<PricingRuleResponse[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [typesRes, resourcesRes, policiesRes, rulesRes] = await Promise.all([
        resourceTypeApi.listAvailable(),
        resourceApi.listByVenue(venueId),
        bookingPolicyApi.listByVenue(venueId),
        pricingRuleApi.listByVenue(venueId),
      ]);
      setResourceTypes(typesRes);
      setResources(resourcesRes);
      setPolicies(policiesRes);
      setRules(sortPricingRules(rulesRes));
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Không thể tải cấu hình bảng giá và chính sách đặt chỗ.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSavePolicy = async (
    resourceTypeId: string,
    payload: UpsertBookingPolicyPayload,
  ) => {
    const saved = await bookingPolicyApi.upsert(venueId, resourceTypeId, payload);
    setPolicies(prev => {
      const exists = prev.some(p => p.resourceTypeId === resourceTypeId);
      return exists
        ? prev.map(p => (p.resourceTypeId === resourceTypeId ? saved : p))
        : [...prev, saved];
    });
  };

  const handleResetPolicy = async (resourceTypeId: string) => {
    await bookingPolicyApi.remove(venueId, resourceTypeId);
    setPolicies(prev => prev.filter(p => p.resourceTypeId !== resourceTypeId));
  };

  const handleCreateRule = async (payload: CreatePricingRulePayload) => {
    const created = await pricingRuleApi.create(venueId, payload);
    setRules(prev => sortPricingRules([...prev, created]));
  };

  const handleUpdateRule = async (
    ruleId: string,
    payload: CreatePricingRulePayload,
  ) => {
    const updated = await pricingRuleApi.update(venueId, ruleId, payload);
    setRules(prev =>
      sortPricingRules(prev.map(rule => (rule.id === ruleId ? updated : rule))),
    );
  };

  const handleDeleteRule = async (ruleId: string) => {
    await pricingRuleApi.remove(venueId, ruleId);
    setRules(prev => prev.filter(rule => rule.id !== ruleId));
  };

  if (isLoading) {
    return (
      <div
        className="space-y-4"
        role="status"
        aria-busy="true"
        aria-label="Đang tải bảng giá và chính sách đặt chỗ"
      >
        <div className="h-14 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
        <div className="h-32 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
        <div className="h-44 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5"
      >
        <p className="text-[14px] font-bold text-[#B91C1C]">{loadError}</p>
        <button
          type="button"
          onClick={loadData}
          className="mt-3 h-[38px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  const activeRulesCount = rules.filter(r => r.active).length;

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Status Overview */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Phân mục giá và chính sách"
          className="inline-flex flex-wrap gap-1.5 rounded-xl bg-white border border-[#E2E8F0] p-1"
        >
          <button
            id="subtab-pricing"
            type="button"
            role="tab"
            aria-selected={subTab === 'pricing'}
            aria-controls="panel-pricing"
            onClick={() => setSubTab('pricing')}
            className={`h-[36px] rounded-lg px-3.5 text-[13px] font-bold transition-all cursor-pointer ${
              subTab === 'pricing'
                ? 'bg-[#329DD2] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Bảng giá &amp; Tính thử ({activeRulesCount})
          </button>
          <button
            id="subtab-policy"
            type="button"
            role="tab"
            aria-selected={subTab === 'policy'}
            aria-controls="panel-policy"
            onClick={() => setSubTab('policy')}
            className={`h-[36px] rounded-lg px-3.5 text-[13px] font-bold transition-all cursor-pointer ${
              subTab === 'policy'
                ? 'bg-[#329DD2] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Chính sách đặt chỗ &amp; Cọc ({policies.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#475569]">
          <span className="rounded-full bg-[#EAF6FC] px-2.5 py-1 font-bold text-[#1E7EB0]">
            {activeRulesCount}/{rules.length} khung giá đang bật
          </span>
          <span className="rounded-full bg-white border border-[#E2E8F0] px-2.5 py-1">
            {policies.length}/{resourceTypes.length} loại có chính sách riêng
          </span>
        </div>
      </div>

      {subTab === 'pricing' ? (
        <div
          id="panel-pricing"
          role="tabpanel"
          aria-labelledby="subtab-pricing"
          className="space-y-6"
        >
          <PricingRulesSection
            resourceTypes={resourceTypes}
            resources={resources}
            rules={rules}
            onCreateRule={handleCreateRule}
            onUpdateRule={handleUpdateRule}
            onDeleteRule={handleDeleteRule}
          />
          <PricePreviewCard venueId={venueId} resources={resources} />
        </div>
      ) : (
        <div
          id="panel-policy"
          role="tabpanel"
          aria-labelledby="subtab-policy"
        >
          <BookingPolicyEditor
            resourceTypes={resourceTypes}
            policies={policies}
            onSavePolicy={handleSavePolicy}
            onResetPolicy={handleResetPolicy}
          />
        </div>
      )}
    </div>
  );
}
