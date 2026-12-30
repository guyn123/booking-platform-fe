import { BookingStatus } from '@/features/public-booking/types';

export type PaymentKind = 'DEPOSIT' | 'BALANCE' | 'FULL' | 'REFUND';

export type PaymentMethod = 'CASH' | 'VIETQR' | 'VNPAY';

export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';

export type BookingPaymentStatus =
  | 'NOT_REQUIRED'
  | 'UNPAID'
  | 'PARTIAL'
  | 'DEPOSIT_PAID'
  | 'PAID'
  | 'REFUNDED'
  | string;

export interface VietnamBankInfo {
  bin: string;
  shortName: string;
  fullName: string;
}

export interface VenueBankAccountResponse {
  venueId: string;
  bankBin: string | null;
  bankShortName: string | null;
  bankAccountNo: string | null;
  bankAccountName: string | null;
  configured: boolean;
  version: number;
}

export interface UpdateVenueBankAccountPayload {
  bankBin: string;
  bankAccountNo: string;
  bankAccountName: string;
  version?: number;
}

export interface PaymentResponse {
  id: string;
  bookingId: string;
  bookingCode: string;
  kind: PaymentKind;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  provider: string | null;
  providerTxnRef: string | null;
  qrCode: string | null;
  qrImageUrl: string | null;
  checkoutUrl: string | null;
  bankBin: string | null;
  bankShortName: string | null;
  bankAccountNo: string | null;
  bankAccountName: string | null;
  transferContent: string | null;
  expiresAt: string | null;
  paidAt: string | null;
  createdAt: string;
  reused: boolean;
}

export interface BookingPaymentOverviewResponse {
  bookingId: string;
  bookingCode: string;
  bookingStatus: BookingStatus;
  priceTotal: number;
  depositRequired: number;
  netPaid: number;
  remainingAmount: number;
  paymentStatus: BookingPaymentStatus;
  confirmedAt: string | null;
  payments: PaymentResponse[];
}

export interface PaymentActionResponse {
  payment: PaymentResponse;
  overview: BookingPaymentOverviewResponse;
  alreadyProcessed: boolean;
}

export interface CreatePublicPaymentPayload {
  holdToken: string;
  method: PaymentMethod;
  kind?: 'DEPOSIT' | 'FULL';
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  participants?: number;
  purpose?: string;
  note?: string;
}

export interface CreateManagePaymentPayload {
  method: PaymentMethod;
  kind: 'DEPOSIT' | 'BALANCE' | 'FULL';
  amount?: number;
  note?: string;
}

export interface CollectPaymentPayload {
  method: 'CASH' | 'VIETQR';
  kind: 'DEPOSIT' | 'BALANCE' | 'FULL';
  amount?: number;
  providerTxnRef?: string;
  note?: string;
}

export interface ConfirmPaymentPayload {
  providerTxnRef?: string;
  note?: string;
}

export interface RefundPaymentPayload {
  method: PaymentMethod;
  amount: number;
  reason?: string;
  providerTxnRef?: string;
}
