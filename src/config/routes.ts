import { EAccountRole } from '@/types/common';

export interface IRouteConfig {
  path: string;
  roles?: EAccountRole[];
  children?: IRouteConfig[];
}

export const routeConfig: IRouteConfig[] = [
  {
    path: '/admin',
    roles: [EAccountRole.SUPER_ADMIN],
  },
  {
    path: '/dashboard',
    roles: [EAccountRole.SUPER_ADMIN, EAccountRole.OWNER, EAccountRole.STAFF],
  },
  {
    path: '/onboarding',
    roles: [EAccountRole.SUPER_ADMIN, EAccountRole.OWNER, EAccountRole.CUSTOMER],
  },
  {
    path: '/lich-cua-toi',
    roles: [
      EAccountRole.SUPER_ADMIN,
      EAccountRole.OWNER,
      EAccountRole.STAFF,
      EAccountRole.CUSTOMER,
    ],
  },
  {
    path: '/icon-gallery',
  },
  {
    path: '/permission-denied',
  },
];
