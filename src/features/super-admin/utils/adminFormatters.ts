import { TenantStatus } from '../types';

export function formatAdminDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatAdminDate(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export const TENANT_STATUS_META: Record<
  TenantStatus,
  { label: string; className: string; dotClassName: string }
> = {
  ACTIVE: {
    label: 'Đang hoạt động',
    className: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    dotClassName: 'bg-[#10B981]',
  },
  PENDING: {
    label: 'Chờ duyệt',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dotClassName: 'bg-[#F59E0B]',
  },
  SUSPENDED: {
    label: 'Tạm ngưng',
    className: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    dotClassName: 'bg-[#EF4444]',
  },
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  PLAN_CREATED: 'Tạo gói dịch vụ',
  PLAN_UPDATED: 'Cập nhật gói dịch vụ',
  TENANT_STATUS_UPDATED: 'Đổi trạng thái tổ chức',
  TENANT_PLAN_UPDATED: 'Đổi gói dịch vụ tổ chức',
  SYSTEM_RESOURCE_TYPE_CREATED: 'Tạo loại tài nguyên hệ thống',
  SYSTEM_RESOURCE_TYPE_UPDATED: 'Sửa loại tài nguyên hệ thống',
  SYSTEM_RESOURCE_TYPE_DELETED: 'Xóa loại tài nguyên hệ thống',
  VENUE_BANK_ACCOUNT_UPDATED: 'Cập nhật tài khoản ngân hàng',
  VENUE_BANK_ACCOUNT_CLEARED: 'Gỡ tài khoản ngân hàng',
  VENUE_DELETED: 'Xóa cơ sở',
  PAYMENT_CONFIRMED_MANUAL: 'Xác nhận thanh toán thủ công',
  PAYMENT_COLLECTED_COUNTER: 'Thu tiền tại quầy',
  PAYMENT_REFUNDED: 'Hoàn tiền thanh toán',
  BOOKING_CANCELLED_BY_STAFF: 'Nhân viên hủy đơn',
  BOOKING_MARKED_NO_SHOW: 'Đánh dấu khách vắng mặt',
  CUSTOMER_FLAG_CREATED: 'Gắn cờ khách hàng',
  CUSTOMER_FLAG_UPDATED: 'Cập nhật cờ khách hàng',
  CUSTOMER_FLAG_DELETED: 'Gỡ cờ khách hàng',
  STAFF_INVITED: 'Mời nhân viên',
  STAFF_INVITATION_REVOKED: 'Thu hồi lời mời nhân viên',
  STAFF_STATUS_UPDATED: 'Đổi trạng thái nhân viên',
  STAFF_REMOVED: 'Gỡ nhân viên khỏi tổ chức',
};

export function getAuditActionLabel(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action;
}
