import { IAccountInfo } from '@/types/common';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const defaultState: IAccountInfo = {
  user: undefined,
  isConfirmed: false,
  dataProfile: undefined,
};

interface UserStore extends IAccountInfo {
  updateUser: (account: IAccountInfo) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    set => ({
      updateUser: account =>
        set({
          user: account.user,
          isConfirmed: account.isConfirmed,
          dataProfile: account.dataProfile,
        }),
      clearUser: () => set({ ...defaultState }),
    }),
    {
      name: 'user-storage',
    },
  ),
);
