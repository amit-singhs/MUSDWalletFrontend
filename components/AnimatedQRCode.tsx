import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';

interface AnimatedQRCodeProps {
  value: string;
  size?: number;
  label?: string;
  showScanPulse?: boolean;
  showScanLine?: boolean;
}

export function AnimatedQRCode({ 
  value, 
  size = 200, 
  label,
  showScanPulse = true,
  showScanLine = false,
}: AnimatedQRCodeProps) {
  const { theme } = useTheme();
  
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);
  const scanLineY = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 100 });
    opacity.value = withTiming(1, { duration: 300 });
    
    glowOpacity.value = withDelay(
      300,
      withRepeat(
        withSequence(
          withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    if (showScanPulse) {
      pulseScale.value = withDelay(
        500,
        withRepeat(
          withSequence(
            withTiming(1.15, { duration: 1000, easing: Easing.out(Easing.ease) }),
            withTiming(1, { duration: 1000, easing: Easing.in(Easing.ease) })
          ),
          -1,
          true
        )
      );

      pulseOpacity.value = withDelay(
        500,
        withRepeat(
          withSequence(
            withTiming(0, { duration: 1000 }),
            withTiming(0.4, { duration: 1000 })
          ),
          -1,
          true
        )
      );

    }
    
    if (showScanLine) {
      scanLineY.value = withDelay(
        800,
        withRepeat(
          withSequence(
            withTiming(size, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
            withTiming(0, { duration: 0 })
          ),
          -1
        )
      );
    }
  }, [size, showScanPulse, showScanLine]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanLineY.value }],
    opacity: interpolate(
      scanLineY.value,
      [0, size * 0.1, size * 0.9, size],
      [0, 1, 1, 0]
    ),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={styles.wrapper}>
      <Animated.View style={containerStyle}>
        {showScanPulse ? (
          <Animated.View 
            style={[
              styles.pulse, 
              { 
                width: size + 40, 
                height: size + 40,
                borderColor: theme.primary,
              },
              pulseStyle
            ]} 
          />
        ) : null}
        
        <Animated.View 
          style={[
            styles.glow, 
            { 
              width: size + 20, 
              height: size + 20,
              backgroundColor: theme.primary,
            },
            glowStyle
          ]} 
        />

        <View style={[styles.qrContainer, { width: size + 32, height: size + 32 }]}>
          <View style={styles.cornerTL} />
          <View style={styles.cornerTR} />
          <View style={styles.cornerBL} />
          <View style={styles.cornerBR} />

          <View style={[styles.qrInner, { backgroundColor: 'white' }]}>
            <QRCode
              value={value}
              size={size}
              color="#000000"
              backgroundColor="white"
            />
            
            {showScanLine ? (
              <Animated.View 
                style={[
                  styles.scanLine, 
                  { 
                    width: size,
                    backgroundColor: theme.primary,
                  },
                  scanLineStyle
                ]} 
              />
            ) : null}
          </View>
        </View>
      </Animated.View>

      {label ? (
        <Animated.View style={[styles.labelContainer, containerStyle]}>
          <View style={[styles.labelBadge, { backgroundColor: theme.primaryContainer }]}>
            <ThemedText style={[styles.labelText, { color: theme.primary }]}>
              {label}
            </ThemedText>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  pulse: {
    position: 'absolute',
    borderRadius: BorderRadius.md + 4,
    borderWidth: 2,
  },
  glow: {
    position: 'absolute',
    borderRadius: BorderRadius.md,
    opacity: 0.2,
  },
  qrContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    backgroundColor: 'white',
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#22C55E',
    borderTopLeftRadius: BorderRadius.sm,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#22C55E',
    borderTopRightRadius: BorderRadius.sm,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#22C55E',
    borderBottomLeftRadius: BorderRadius.sm,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#22C55E',
    borderBottomRightRadius: BorderRadius.sm,
  },
  qrInner: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 2,
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  labelContainer: {
    marginTop: Spacing.sm,
  },
  labelBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  labelText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
