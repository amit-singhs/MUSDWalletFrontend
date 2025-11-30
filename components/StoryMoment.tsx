import React, { useEffect } from 'react';
import { View, StyleSheet, Text, Pressable, AccessibilityInfo, ImageSourcePropType } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
  withTiming,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useReducedMotion,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface StoryMomentProps {
  question: string;
  answer: string;
  detail?: string;
  icon: keyof typeof Feather.glyphMap;
  iconColor?: string;
  illustration?: ImageSourcePropType;
  topPadding?: number;
  footerProps?: FooterProps;
}

export function StoryMoment({
  question,
  answer,
  detail,
  icon,
  iconColor = BlueprintColors.azure,
  illustration,
  topPadding = 0,
  footerProps,
}: StoryMomentProps) {
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  
  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.3)' : 'rgba(248, 251, 253, 0.9)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.2)' : 'rgba(74, 144, 217, 0.15)';
  
  const answerOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const answerTranslateY = useSharedValue(reducedMotion ? 0 : 30);
  const detailOpacity = useSharedValue(reducedMotion ? 1 : 0);
  
  useEffect(() => {
    if (!reducedMotion) {
      answerOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
      answerTranslateY.value = withDelay(400, withSpring(0, { damping: 15, stiffness: 100 }));
      if (detail) {
        detailOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
      }
    }
  }, [reducedMotion]);
  
  const answerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: answerOpacity.value,
    transform: [{ translateY: answerTranslateY.value }],
  }));
  
  const detailAnimatedStyle = useAnimatedStyle(() => ({
    opacity: detailOpacity.value,
  }));

  const illustrationEntering = reducedMotion ? undefined : FadeInUp.duration(500);
  const iconEntering = reducedMotion ? undefined : FadeIn.duration(300);
  const questionEntering = reducedMotion ? undefined : FadeInDown.delay(100).duration(400);

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.content}>
        {illustration ? (
          <Animated.View entering={illustrationEntering} style={styles.illustrationContainer}>
            <Image 
              source={illustration} 
              style={styles.illustration}
              contentFit="contain"
            />
          </Animated.View>
        ) : (
          <Animated.View 
            entering={iconEntering}
            style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}
          >
            <Feather name={icon} size={40} color={iconColor} />
          </Animated.View>
        )}
        
        <Animated.Text 
          entering={questionEntering}
          style={[styles.question, { color: secondaryTextColor }]}
        >
          {question}
        </Animated.Text>
        
        <Animated.View style={[styles.answerCard, answerAnimatedStyle, { backgroundColor: cardBackground, borderColor: cardBorder }]}>
          <Text style={[styles.answer, { color: primaryTextColor }]}>
            {answer}
          </Text>
        </Animated.View>
        
        {detail ? (
          <Animated.Text style={[styles.detail, detailAnimatedStyle, { color: secondaryTextColor }]}>
            {detail}
          </Animated.Text>
        ) : null}
      </View>

      {footerProps ? (
        <View style={[styles.footer, { paddingBottom: footerProps.bottomPadding }]}>
          {footerProps.renderProgressDots()}
          {footerProps.renderNextButton ? footerProps.renderNextButton() : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Spacing['2xl'],
  },
  illustrationContainer: {
    width: '100%',
    height: 180,
    marginBottom: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2xl'],
  },
  question: {
    fontSize: 22,
    fontWeight: '400',
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
    lineHeight: 30,
    fontStyle: 'italic',
  },
  answerCard: {
    width: '100%',
    padding: Spacing['2xl'],
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  answer: {
    fontSize: 24,
    fontWeight: '300',
    textAlign: 'center',
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  detail: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
  },
  footer: {
    alignItems: 'center',
  },
});
