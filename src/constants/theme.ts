export const Colors = {
  text: '#000',
  background: '#fff',
  tint: '#1976D2',
  tabIconDefault: '#ccc',
  destructive: '#FF3B30',
  tabIconSelected: '#1976D2',
};

export const Fonts = {
  mono: 'Roboto Mono',
  sans: 'Roboto',
};

export type ThemeColor = 'text' | 'background' | 'tint' | 'tabIconDefault' | 'tabIconSelected' | 'destructive';

export const Theme = {
  ...Colors,
  colors: {
    light: Colors,
    dark: {
      text: '#fff',
      background: '#000',
      tint: '#1976D2',
      tabIconDefault: '#888',
      tabIconSelected: '#1976D2',
    },
  },
};