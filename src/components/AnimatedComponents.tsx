import React from 'react';
import { Animated, View, ViewStyle } from 'react-native';
import { useFadeIn } from '@/hooks/useAnimations';

interface AnimatedFadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  style?: ViewStyle;
}

export function AnimatedFadeIn({ children, delay = 0, duration = 400, style }: AnimatedFadeInProps) {
  const { opacity, transform } = useFadeIn(delay, duration);

  return (
    <Animated.View style={[{ opacity, transform }, style]}>
      {children}
    </Animated.View>
  );
}

/**
 * Animated counter that counts up/down to a value with a scale pulse
 */
interface AnimatedCounterProps {
  value: number;
  duration?: number;
  style?: ViewStyle;
}

export function AnimatedCounter({ value, duration = 800, style }: AnimatedCounterProps) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const opacity = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0.5,
        duration: duration / 2,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1.1,
        duration: duration / 2,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: duration / 2,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: duration / 2,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [value, duration]);

  return (
    <Animated.View style={[{ opacity, transform: [{ scale }] }, style]}>
      {value}
    </Animated.View>
  );
}

/**
 * Animated success checkmark overlay
 */
interface AnimatedSuccessProps {
  visible: boolean;
  onAnimationEnd?: () => void;
  size?: number;
}

export function AnimatedSuccess({ visible, onAnimationEnd, size = 60 }: AnimatedSuccessProps) {
  const scale = React.useRef(new Animated.Value(0)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      scale.setValue(0);
      opacity.setValue(1);
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 15,
          bounciness: 12,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 800,
          delay: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onAnimationEnd?.();
      });
    }
  }, [visible, scale, opacity, onAnimationEnd]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -size / 2,
        marginTop: -size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#34C759',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: [{ scale }],
      }}
    >
      <View style={{ width: size * 0.5, height: size * 0.3, borderLeftWidth: 3, borderBottomWidth: 3, borderColor: '#FFF', transform: [{ rotate: '-45deg' }, { translateY: -4 }] }} />
    </Animated.View>
  );
}