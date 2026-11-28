import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { ThemedText } from './themed-text';
import { useTheme } from '@/hooks/use-theme';

interface EmptyStateProps {
  message: string;
  icon?: string;
  color?: string;
  textColor?: string;
  style?: object;
}

export function EmptyState({ message, icon = '•', color, textColor, style }: EmptyStateProps) {
  const { colors } = useTheme();
  const translateY = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -4,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 4,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [translateY]);

  return (
    <Animated.View style={[styles.container, style, { transform: [{ translateY }] }]}>
      <View style={[styles.content, color ? { backgroundColor: color } : null]}>
        <ThemedText style={{ fontSize: 32, marginBottom: 16, color: textColor || colors.textTertiary }}>{icon}</ThemedText>
        <ThemedText type="small" style={{ color: textColor || colors.textTertiary, textAlign: 'center' }}>
          {message}
        </ThemedText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});