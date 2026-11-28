import { LightColors, DarkColors, ThemeColor } from '@/constants/theme';
import { useEffect, useRef, useState } from 'react';

export interface ThemeColors {
  [key: string]: string;
}

export function useTheme() {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const savedMode = localStorage.getItem('reminderapp_theme');
    if (savedMode === 'dark' || savedMode === 'light') {
      setMode(savedMode);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('reminderapp_theme', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const colors = mode === 'dark' ? DarkColors : LightColors;

  return {
    mode,
    toggleTheme,
    colors,
  };
}