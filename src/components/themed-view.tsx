import { View, type ViewProps } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

export interface ThemedViewProps extends ViewProps {
  lightColor?: string;
  darkColor?: string;
  type?: string;
}

export function ThemedView({
  style,
  lightColor,
  darkColor,
  type,
  ...otherProps
}: ThemedViewProps) {
  const { mode, colors } = useTheme();
  let backgroundColor = colors.background;

  if (type && colors[type]) {
    backgroundColor = colors[type];
  } else if (mode === 'dark' && darkColor) {
    backgroundColor = darkColor;
  } else if (mode === 'light' && lightColor) {
    backgroundColor = lightColor;
  }

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}