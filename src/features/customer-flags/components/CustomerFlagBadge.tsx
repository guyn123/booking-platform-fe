'use client';

import { CustomerFlagAction } from '../types';

interface CustomerFlagBadgeProps {
  action: CustomerFlagAction;
  noShowCount?: number;
  compact?: boolean;
}

export function CustomerFlagBadge({
  action,
  noShowCount,
  compact = false,
}: CustomerFlagBadgeProps) {
  const isBlocked = action === 'BLOCK';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-0.5 text-[11.5px]'
      } ${
        isBlocked
          ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
          : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
      }`}
    >
      <span
        className={`rounded-full shrink-0 ${compact ? 'h-1.5 w-1.5' : 'h-2 w-2'} ${
          isBlocked ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'
        }`}
        aria-hidden="true"
      />
      <span>
        {isBlocked
          ? compact
            ? 'Chặn đặt'
            : 'Chặn đặt sân'
          : compact
            ? 'Ép cọc'
            : 'Bắt buộc đặt cọc'}
        {!compact && noShowCount != null && noShowCount > 0
          ? ` · ${noShowCount} lần vắng`
          : ''}
      </span>
    </span>
  );
}
