import React from 'react';
import { Animated, Pressable, StyleProp, ViewStyle, PressableProps } from 'react-native';
import { usePressAnimation } from '@/hooks/useAnimations';

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
}

export function AnimatedPressable({ children, style, onPress, scaleTo = 0.94, ...rest }: AnimatedPressableProps) {
  const { scale, onPressIn, onPressOut } = usePressAnimation(scaleTo);

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} style={{ width: '100%' }} {...rest}>
        {children}
      </Pressable>
    </Animated.View>
  );
}