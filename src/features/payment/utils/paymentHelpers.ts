import {
  BookingPaymentStatus,
  PaymentKind,
  PaymentMethod,
  PaymentStatus,
} from '../types';

export interface PaymentStatusBadgeMeta {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
}

export function getBookingPaymentStatusMeta(
  status?: BookingPaymentStatus | null,
): PaymentStatusBadgeMeta {
  switch ((status ?? 'UNPAID').toUpperCase()) {
    case 'NOT_REQUIRED':
      return {
        label: 'Miễn phí',
        shortLabel: 'Miễn phí',
        badgeClass: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
        dotClass: 'bg-[#64748B]',
      };
    case 'PAID':
      return {
        label: 'Đã thanh toán đủ',
        shortLabel: 'Đã thu đủ',
        badgeClass: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
        dotClass: 'bg-[#10B981]',
      };
    case 'DEPOSIT_PAID':
      return {
        label: 'Đã thanh toán cọc',
        shortLabel: 'Đã cọc',
        badgeClass: 'bg-[#EAF6FC] text-[#1E7EB0] border-[#BAE6FD]',
        dotClass: 'bg-[#329DD2]',
      };
    case 'PARTIAL':
    case 'PARTIALLY_PAID':
      return {
        label: 'Thanh toán một phần',
        shortLabel: 'Thu 1 phần',
        badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
        dotClass: 'bg-[#F59E0B]',
      };
    case 'REFUNDED':
      return {
        label: 'Đã hoàn tiền',
        shortLabel: 'Đã hoàn',
        badgeClass: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
        dotClass: 'bg-[#64748B]',
      };
    default:
      return {
        label: 'Chưa thanh toán',
        shortLabel: 'Chưa thu',
        badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
        dotClass: 'bg-[#DC2626]',
      };
  }
}

export function getPaymentRecordStatusMeta(status: PaymentStatus): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'SUCCEEDED':
      return {
        label: 'Thành công',
        badgeClass: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
      };
    case 'PENDING':
      return {
        label: 'Chờ thanh toán',
        badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
      };
    case 'FAILED':
      return {
        label: 'Thất bại',
        badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
      };
    default:
      return {
        label: 'Đã hủy',
        badgeClass: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
      };
  }
}

export function getPaymentKindLabel(kind: PaymentKind): string {
  switch (kind) {
    case 'DEPOSIT':
      return 'Tiền cọc';
    case 'BALANCE':
      return 'Phần còn lại';
    case 'FULL':
      return 'Toàn bộ';
    case 'REFUND':
      return 'Hoàn tiền';
    default:
      return kind;
  }
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'VIETQR':
      return 'VietQR / Chuyển khoản';
    case 'CASH':
      return 'Tiền mặt';
    case 'VNPAY':
      return 'VNPay';
    default:
      return method;
  }
}
