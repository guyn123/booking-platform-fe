import { EAccountRole } from '@/types/common';

export interface IRouteConfig {
  path: string;
  roles?: EAccountRole[];
  children?: IRouteConfig[];
}

export const routeConfig: IRouteConfig[] = [
  {
    path: '/icon-gallery',
  },
  {
    path: '/permission-denied',
  },
];
