export interface ThemeColors {
  text: string;
  textSecondary: string;
  textTertiary: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  tint: string;
  tintMuted: string;
  border: string;
  destructive: string;
  success: string;
  warning: string;
  onTint: string;
  tabIconDefault: string;
  tabIconSelected: string;
  [key: string]: string;
}

export const LightColors: ThemeColors = {
  text: '#111111',
  textSecondary: '#6B6B70',
  textTertiary: '#9A9AA0',
  background: '#FFFFFF',
  surface: '#F7F7F8',
  surfaceElevated: '#FFFFFF',
  tint: '#007AFF',
  tintMuted: '#E5F1FF',
  border: '#E6E6EA',
  destructive: '#FF3B30',
  success: '#34C759',
  warning: '#FF9500',
  onTint: '#FFFFFF',
  tabIconDefault: '#9A9AA0',
  tabIconSelected: '#007AFF',
};

export const DarkColors: ThemeColors = {
  text: '#F5F5F7',
  textSecondary: '#9A9AA0',
  textTertiary: '#6B6B70',
  background: '#0A0A0B',
  surface: '#161618',
  surfaceElevated: '#1E1E20',
  tint: '#0A84FF',
  tintMuted: '#10233A',
  border: '#2A2A2D',
  destructive: '#FF453A',
  success: '#30D158',
  warning: '#FF9F0A',
  onTint: '#FFFFFF',
  tabIconDefault: '#6B6B70',
  tabIconSelected: '#0A84FF',
};

export const Colors = LightColors;

export type ThemeColor = keyof ThemeColors;

export type ThemeName = 'light' | 'dark';

export const THEME_STORAGE_KEY = '@reminderapp:theme';