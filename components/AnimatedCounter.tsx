import React, { useEffect, useRef } from 'react';
import { StyleSheet, TextStyle, Text as RNText, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  withSequence,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

const AnimatedText = Animated.createAnimatedComponent(RNText);

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  style?: TextStyle;
  colorOverride?: string;
  onAnimationComplete?: () => void;
}

function formatNumber(num: number, decimals: number, prefix: string, suffix: string): string {
  'worklet';
  const fixed = num.toFixed(decimals);
  const parts = fixed.split('.');
  const intPart = parts[0];
  const decPart = parts[1] || '';
  
  let formatted = '';
  const len = intPart.length;
  for (let i = 0; i < len; i++) {
    if (i > 0 && (len - i) % 3 === 0) {
      formatted += ',';
    }
    formatted += intPart[i];
  }
  
  const result = decimals > 0 ? `${formatted}.${decPart}` : formatted;
  return `${prefix}${result}${suffix}`;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  duration = 1000,
  style,
  colorOverride,
  onAnimationComplete,
}: AnimatedCounterProps) {
  const { theme } = useTheme();
  const animatedValue = useSharedValue(value);
  const scale = useSharedValue(1);
  const previousValue = useRef(value);
  const hapticTriggered = useRef(false);

  const triggerHaptic = (isIncrease: boolean) => {
    Haptics.impactAsync(
      isIncrease 
        ? Haptics.ImpactFeedbackStyle.Medium 
        : Haptics.ImpactFeedbackStyle.Light
    );
  };

  const notifyComplete = () => {
    onAnimationComplete?.();
  };

  useEffect(() => {
    const prev = previousValue.current;
    const isIncrease = value > prev;
    const hasChanged = prev !== value;
    
    hapticTriggered.current = false;

    animatedValue.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.cubic),
    }, (finished) => {
      if (finished) {
        runOnJS(notifyComplete)();
      }
    });

    if (prev !== 0 && hasChanged) {
      scale.value = withSequence(
        withSpring(isIncrease ? 1.05 : 0.95, { damping: 10, stiffness: 200 }),
        withSpring(1, { damping: 15 })
      );

      if (!hapticTriggered.current) {
        hapticTriggered.current = true;
        triggerHaptic(isIncrease);
      }
    }

    previousValue.current = value;
  }, [value, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedProps = useAnimatedProps(() => {
    const text = formatNumber(animatedValue.value, decimals, prefix, suffix);
    return {
      text,
    } as any;
  });

  const textColor = colorOverride || theme.text;

  if (Platform.OS === 'web') {
    return (
      <Animated.View style={animatedStyle}>
        <WebAnimatedCounter
          value={value}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
          duration={duration}
          style={style}
          textColor={textColor}
        />
      </Animated.View>
    );
  }

  return (
    <Animated.View style={animatedStyle}>
      <AnimatedText
        style={[style, { color: textColor }]}
        animatedProps={animatedProps}
      />
    </Animated.View>
  );
}

function WebAnimatedCounter({
  value,
  prefix,
  suffix,
  decimals,
  duration,
  style,
  textColor,
}: {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  duration: number;
  style?: TextStyle;
  textColor: string;
}) {
  const [displayText, setDisplayText] = React.useState(
    formatNumberJS(value, decimals, prefix, suffix)
  );
  const animationRef = useRef<number | null>(null);
  const startValueRef = useRef(value);

  useEffect(() => {
    const startValue = startValueRef.current;
    const endValue = value;
    const startTime = Date.now();

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      
      const currentValue = startValue + (endValue - startValue) * eased;
      setDisplayText(formatNumberJS(currentValue, decimals, prefix, suffix));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        startValueRef.current = endValue;
        animationRef.current = null;
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, prefix, suffix, decimals, duration]);

  return (
    <RNText style={[style, { color: textColor }]}>
      {displayText}
    </RNText>
  );
}

function formatNumberJS(num: number, decimals: number, prefix: string, suffix: string): string {
  const parts = num.toFixed(decimals).split('.');
  const intPart = parts[0];
  const decPart = parts[1] || '';
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const result = decimals > 0 ? `${formattedInt}.${decPart}` : formattedInt;
  return `${prefix}${result}${suffix}`;
}

const styles = StyleSheet.create({});
