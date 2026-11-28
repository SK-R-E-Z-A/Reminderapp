import { Text, type TextProps } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextType =
  | 'default'
  | 'title'
  | 'small'
  | 'smallBold'
  | 'subtitle'
  | 'link'
  | 'linkPrimary'
  | 'code';

export interface ThemedTextProps extends TextProps {
  type?: ThemedTextType;
  themeColor?: string;
}

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  ...rest
}: ThemedTextProps) {
  const { colors } = useTheme();

  const color = themeColor ? colors[themeColor] : colors.text;

  const fontStyles = {
    default: { fontSize: 16, fontWeight: '500' as const, lineHeight: 22 },
    title: { fontSize: 34, fontWeight: '600' as const, lineHeight: 40 },
    subtitle: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
    small: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
    smallBold: { fontSize: 14, fontWeight: '700' as const, lineHeight: 20 },
    link: { fontSize: 14, fontWeight: '400' as const, lineHeight: 30 },
    linkPrimary: { fontSize: 14, fontWeight: '400' as const, lineHeight: 30, color: '#3c87f7' },
    code: { fontFamily: 'Menlo', fontSize: 12, fontWeight: '500' as const },
  };

  return (
    <Text
      style={[fontStyles[type], { color }, style]}
      {...rest}
    />
  );
}