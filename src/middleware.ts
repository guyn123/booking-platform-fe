import { NextResponse, NextRequest } from 'next/server';
import type { StorageValue } from 'zustand/middleware';
import type { TokenStoreState } from './stores/tokenStore';
import { IRouteConfig, routeConfig } from './config/routes';
import { EAccountRole } from './types/common';
import {
  getDefaultRouteForRole,
  isValidRole,
} from './features/auth/utils/roleRouting';

type RouteAccessResult = 'allowed' | 'unauthenticated' | 'forbidden';

const AUTH_GUEST_ONLY_PATHS = ['/login', '/register'];

const parseTokenCookie = (rawValue?: string): TokenStoreState => {
  if (!rawValue) {
    return {};
  }
  try {
    const parsed = JSON.parse(rawValue) as StorageValue<TokenStoreState>;
    return parsed?.state ?? {};
  } catch {
    try {
      const decoded = decodeURIComponent(rawValue);
      const parsed = JSON.parse(decoded) as StorageValue<TokenStoreState>;
      return parsed?.state ?? {};
    } catch {
      return {};
    }
  }
};

const matchesRouteSegment = (pathname: string, routePath: string): boolean => {
  if (routePath.startsWith('[') && routePath.endsWith(']')) {
    return true;
  }
  return pathname === routePath || pathname.startsWith(`${routePath}/`);
};

const checkPermission = (
  routes: IRouteConfig[],
  pathname: string,
  hasToken: boolean,
  role?: EAccountRole,
): RouteAccessResult => {
  for (const route of routes) {
    if (matchesRouteSegment(pathname, route.path)) {
      if (route.roles && route.roles.length > 0) {
        if (!hasToken || !role) {
          return 'unauthenticated';
        }
        if (!route.roles.includes(role)) {
          return 'forbidden';
        }
      }
      const restPath = pathname.replace(/\/[^/]+/, '');
      if (route.children && restPath) {
        return checkPermission(route.children, restPath, hasToken, role);
      }
      break;
    }
  }
  return 'allowed';
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = parseTokenCookie(request.cookies.get('token-storage')?.value);
  const hasToken =
    typeof session.accessToken === 'string' && session.accessToken.length > 0;
  const role = isValidRole(session.role) ? session.role : undefined;

  if (
    hasToken &&
    role &&
    AUTH_GUEST_ONLY_PATHS.some(
      authPath => pathname === authPath || pathname.startsWith(`${authPath}/`),
    )
  ) {
    return NextResponse.redirect(
      new URL(getDefaultRouteForRole(role), request.url),
    );
  }

  const access = checkPermission(routeConfig, pathname, hasToken, role);

  if (access === 'unauthenticated') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (access === 'forbidden') {
    return NextResponse.redirect(new URL('/permission-denied', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher:
    '/((?!api|_next/static|_next/image|favicon.ico|permission-denied|.*\\..*).*)',
};
