import { UserProfile } from '@/types/common';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserStoreState {
  user?: UserProfile;
}

interface UserStore extends UserStoreState {
  setUser: (user: UserProfile) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    set => ({
      user: undefined,
      setUser: user => set({ user }),
      clearUser: () => {
        set({ user: undefined });
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('user-storage');
        }
      },
    }),
    {
      name: 'user-storage',
    },
  ),
);
