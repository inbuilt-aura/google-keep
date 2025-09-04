'use client';
import { ReactNode, useEffect, useState } from 'react';
import { ThemeStoreProvider, useThemeStore } from '../store/theme-store';
import { ClientOnly } from './client-only';

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeStoreProvider>
      <ClientOnly>
        <ThemeSync />
      </ClientOnly>
      {children}
    </ThemeStoreProvider>
  );
}

function ThemeSync() {
  const theme = useThemeStore(state => state.theme);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
  }, [theme]);
  return null;
}
