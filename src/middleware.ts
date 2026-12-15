import { NextResponse, NextRequest } from 'next/server';
import { TokenStoreState } from './stores/tokenStore';
import { StorageValue } from 'zustand/middleware';
import { IRouteConfig, routeConfig } from './config/routes';
import { EAccountRole } from './types/common';

const checkPermission = (
  routeConfig: IRouteConfig[],
  pathname: string,
  role?: EAccountRole,
) => {
  for (const route of routeConfig) {
    if (
      pathname.startsWith(route.path) ||
      (route.path.startsWith('[') && route.path.endsWith(']'))
    ) {
      if (route.roles && route.roles.length) {
        if (typeof role !== 'number' || !route.roles.includes(role)) {
          return false;
        }
      }
      const restPath = pathname.replace(/\/[^\/]+/, '');
      if (route.children && restPath) {
        return checkPermission(route.children, restPath, role);
      }
      break;
    }
  }
  return true;
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tokenStorage: StorageValue<TokenStoreState | undefined> = JSON.parse(
    request.cookies.get('token-storage')?.value || '{}',
  );
  const role = tokenStorage.state?.role;
  const isAllowed = checkPermission(routeConfig, pathname, role);
  if (!isAllowed) {
    return NextResponse.redirect(new URL('/permission-denied', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Use a regex to match all paths except for static assets and API routes
  // The route group names are NOT part of the URL path, so you match the *resulting* path
  matcher:
    '/((?!api|_next/static|_next/image|favicon.ico|permission-denied|.*\\..*).*)',
};
