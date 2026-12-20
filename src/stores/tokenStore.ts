import { AuthSessionResponse, EAccountRole, UserProfile } from '@/types/common';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import cookieStorage from './storages/cookieStorage';
import { useUserStore } from './userStore';

export interface TokenStoreState {
  accessToken?: string;
  refreshToken?: string;
  role?: EAccountRole;
}

interface TokenStore extends TokenStoreState {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSession: (session: AuthSessionResponse) => void;
  syncUser: (user: UserProfile) => void;
  logoutUser: () => void;
}

export const useTokenStore = create<TokenStore>()(
  persist(
    set => ({
      accessToken: undefined,
      refreshToken: undefined,
      role: undefined,
      hasHydrated: false,
      setHasHydrated: hydrated => set({ hasHydrated: hydrated }),
      setSession: session => {
        set({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
          role: session.user.role,
        });
        useUserStore.getState().setUser(session.user);
      },
      syncUser: user => {
        set({ role: user.role });
        useUserStore.getState().setUser(user);
      },
      logoutUser: () => {
        set({
          accessToken: undefined,
          refreshToken: undefined,
          role: undefined,
        });
        cookieStorage.removeItem('token-storage');
        useUserStore.getState().clearUser();
      },
    }),
    {
      name: 'token-storage',
      storage: createJSONStorage(() => cookieStorage),
      partialize: state => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        role: state.role,
      }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
