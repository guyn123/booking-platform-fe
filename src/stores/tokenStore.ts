import { EAccountRole, IAccountInfo } from '@/types/common';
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
  loginUser: (account: IAccountInfo) => void;
  logoutUser: () => void;
}

export const useTokenStore = create<TokenStore>()(
  persist(
    set => ({
      loginUser: account => {
        set({
          accessToken: account.accessToken,
          refreshToken: account.refreshToken,
          role: account.user?.role?.id,
        });
        useUserStore.getState().updateUser(account);
      },
      logoutUser: () => {
        set({
          accessToken: undefined,
          refreshToken: undefined,
          role: undefined,
        });
        useUserStore.getState().clearUser();
      },
    }),
    {
      name: 'token-storage',
      storage: createJSONStorage(() => cookieStorage),
    },
  ),
);
