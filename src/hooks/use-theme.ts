import { LightColors, DarkColors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Appearance } from 'react-native';

export interface ThemeColors {
  [key: string]: string;
}

const THEME_KEY = '@reminderapp:theme';

export function useTheme() {
  const system = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  const [mode, setMode] = useState<'light' | 'dark'>(system);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (!cancelled && (saved === 'dark' || saved === 'light')) setMode(saved);
      } catch {
        // keep system default
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(THEME_KEY, mode).catch(() => {});
  }, [mode]);

  const toggleTheme = () => {
    setMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
  };

  return {
    mode,
    toggleTheme,
    colors: mode === 'dark' ? DarkColors : LightColors,
  };
}