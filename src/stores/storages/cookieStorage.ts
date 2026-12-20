import { StateStorage } from 'zustand/middleware';
import { getCookie, setCookie, removeCookie } from 'typescript-cookie';

const cookieStorage: StateStorage = {
  getItem: (name: string) => {
    return getCookie(name) ?? null;
  },
  setItem: (name: string, value: string) => {
    setCookie(name, value, {
      expires: 7,
      path: '/',
      sameSite: 'lax',
    });
  },
  removeItem: (name: string) => {
    removeCookie(name, { path: '/' });
  },
};

export default cookieStorage;
