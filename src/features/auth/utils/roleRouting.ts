import Config from '@/config';
import { EAccountRole } from '@/types/common';

export const ROLE_LABELS: Record<EAccountRole, string> = {
  [EAccountRole.SUPER_ADMIN]: 'Quản trị hệ thống',
  [EAccountRole.OWNER]: 'Chủ cơ sở',
  [EAccountRole.STAFF]: 'Nhân viên',
  [EAccountRole.CUSTOMER]: 'Khách hàng',
};

export function isValidRole(value: unknown): value is EAccountRole {
  return (
    typeof value === 'string' &&
    Object.values(EAccountRole).includes(value as EAccountRole)
  );
}

export function getDefaultRouteForRole(role?: EAccountRole): string {
  switch (role) {
    case EAccountRole.SUPER_ADMIN:
      return Config.PATHNAME.ADMIN;
    case EAccountRole.OWNER:
    case EAccountRole.STAFF:
      return Config.PATHNAME.DASHBOARD;
    case EAccountRole.CUSTOMER:
    default:
      return Config.PATHNAME.MY_BOOKINGS;
  }
}

export function isSafeRedirectPath(path?: string | null): path is string {
  if (!path) {
    return false;
  }
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return false;
  }
  if (
    trimmed.startsWith(Config.PATHNAME.LOGIN) ||
    trimmed.startsWith(Config.PATHNAME.REGISTER)
  ) {
    return false;
  }
  return true;
}

export function canRoleAccessPath(
  pathname: string,
  role?: EAccountRole,
): boolean {
  if (!role) {
    return false;
  }
  if (pathname.startsWith(Config.PATHNAME.ADMIN)) {
    return role === EAccountRole.SUPER_ADMIN;
  }
  if (pathname.startsWith(Config.PATHNAME.DASHBOARD)) {
    return (
      role === EAccountRole.SUPER_ADMIN ||
      role === EAccountRole.OWNER ||
      role === EAccountRole.STAFF
    );
  }
  if (pathname.startsWith(Config.PATHNAME.ONBOARDING)) {
    return (
      role === EAccountRole.SUPER_ADMIN ||
      role === EAccountRole.OWNER ||
      role === EAccountRole.CUSTOMER
    );
  }
  if (pathname.startsWith(Config.PATHNAME.MY_BOOKINGS)) {
    return true;
  }
  return true;
}
