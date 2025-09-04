'use client';
import { ReactNode } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type ThemeState = {
  theme: 'light' | 'dark';
  toggle: () => void;
  set: (t: 'light' | 'dark') => void;
};

export const useThemeStore = create<ThemeState>()(persist((set, get) => ({
  theme: 'light',
  toggle: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),
  set: (t: 'light' | 'dark') => set({ theme: t })
}), { 
  name: 'keep-theme',
  storage: createJSONStorage(() => {
    if (typeof window !== 'undefined') {
      return localStorage;
    }
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    };
  })
}));

export function ThemeStoreProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
