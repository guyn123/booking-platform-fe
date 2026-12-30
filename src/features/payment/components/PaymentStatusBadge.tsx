'use client';

import { BookingPaymentStatus } from '../types';
import { getBookingPaymentStatusMeta } from '../utils/paymentHelpers';

interface PaymentStatusBadgeProps {
  status?: BookingPaymentStatus | null;
  compact?: boolean;
}

export function PaymentStatusBadge({
  status,
  compact = false,
}: PaymentStatusBadgeProps) {
  const meta = getBookingPaymentStatusMeta(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-0.5 text-[11.5px]'
      } ${meta.badgeClass}`}
    >
      <span
        className={`rounded-full shrink-0 ${compact ? 'h-1.5 w-1.5' : 'h-2 w-2'} ${meta.dotClass}`}
        aria-hidden="true"
      />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}
