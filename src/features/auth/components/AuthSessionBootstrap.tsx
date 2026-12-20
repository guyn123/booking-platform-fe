'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Config from '@/config';
import { useTokenStore } from '@/stores/tokenStore';
import { authApi } from '../api/authApi';

export function useAuthLogout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    const refreshToken = useTokenStore.getState().refreshToken;
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Best-effort server revocation; always clear local session
    } finally {
      useTokenStore.getState().logoutUser();
      setIsLoggingOut(false);
      router.replace(Config.PATHNAME.LOGIN);
    }
  }, [isLoggingOut, router]);

  return { handleLogout, isLoggingOut };
}

export function AuthSessionBootstrap() {
  const router = useRouter();
  const hasHydrated = useTokenStore(state => state.hasHydrated);
  const accessToken = useTokenStore(state => state.accessToken);
  const syncUser = useTokenStore(state => state.syncUser);
  const logoutUser = useTokenStore(state => state.logoutUser);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    let isActive = true;

    if (!accessToken) {
      logoutUser();
      router.replace(Config.PATHNAME.LOGIN);
      return;
    }

    authApi
      .getMe()
      .then(profile => {
        if (isActive && profile) {
          syncUser(profile);
        }
      })
      .catch(() => {
        if (isActive) {
          logoutUser();
          router.replace(Config.PATHNAME.LOGIN);
        }
      });

    return () => {
      isActive = false;
    };
  }, [accessToken, hasHydrated, logoutUser, router, syncUser]);

  return null;
}
