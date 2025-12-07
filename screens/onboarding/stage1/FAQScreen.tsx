import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { 
  FadeInUp, 
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  onContinue: () => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'Is this safe?',
    answer: 'Your dollars are stored on the blockchain - the same technology banks use. Only you have access.',
  },
  {
    question: "What if my family doesn't want to learn a new app?",
    answer: 'It takes 2 minutes to set up. We give you simple messages to share with them.',
  },
  {
    question: 'How do I spend these dollars?',
    answer: "You can sell them anytime for your local currency through the app's marketplace, or send them to others.",
  },
  {
    question: 'What are the fees?',
    answer: 'Sending and receiving is free. You only pay a small fee (about 1%) when you sell for local currency.',
  },
  {
    question: 'What if something goes wrong?',
    answer: "Your money is always yours. You can access it anytime, and we're here to help.",
  },
];

function FAQCard({ item, index }: { item: FAQItem; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const rotation = useSharedValue(0);
  const height = useSharedValue(0);

  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
    rotation.value = withSpring(isExpanded ? 0 : 1, { damping: 15, stiffness: 150 });
    height.value = withTiming(isExpanded ? 0 : 1, { duration: 250 });
  };

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(rotation.value, [0, 1], [0, 180])}deg` }],
  }));

  const answerStyle = useAnimatedStyle(() => ({
    opacity: height.value,
    maxHeight: interpolate(height.value, [0, 1], [0, 200]),
    marginTop: interpolate(height.value, [0, 1], [0, Spacing.md]),
  }));

  return (
    <Animated.View
      entering={FadeInUp.delay(200 + index * 80).springify()}
    >
      <Pressable
        style={[
          styles.faqCard,
          { 
            backgroundColor: cardBg,
            borderColor: isExpanded ? colors.primary : cardBorder,
          },
        ]}
        onPress={toggleExpand}
      >
        <View style={styles.questionRow}>
          <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
            <Feather name="help-circle" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.questionText, { color: primaryTextColor }]}>
            {item.question}
          </Text>
          <Animated.View style={chevronStyle}>
            <Feather name="chevron-down" size={20} color={secondaryTextColor} />
          </Animated.View>
        </View>
        
        <Animated.View style={[styles.answerContainer, answerStyle]}>
          <Text style={[styles.answerText, { color: secondaryTextColor }]}>
            {item.answer}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function FAQScreen({ onContinue }: Props) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View 
          entering={FadeInDown.delay(100).springify()}
          style={styles.headerContainer}
        >
          <Text style={[styles.headline, { color: primaryTextColor }]}>
            Common questions
          </Text>
        </Animated.View>

        <View style={styles.faqContainer}>
          {FAQ_ITEMS.map((item, index) => (
            <FAQCard key={index} item={item} index={index} />
          ))}
        </View>
      </ScrollView>

      <Animated.View 
        entering={FadeInUp.delay(700).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>I'm ready</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  headerContainer: {
    marginBottom: Spacing.xl,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'left',
  },
  faqContainer: {
    gap: Spacing.md,
  },
  faqCard: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionText: {
    flex: 1,
    ...Typography.bodyLarge,
    fontWeight: '500',
  },
  answerContainer: {
    overflow: 'hidden',
    paddingLeft: 52,
  },
  answerText: {
    ...Typography.body,
    lineHeight: 24,
  },
  buttonContainer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing['2xl'],
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  buttonText: {
    ...Typography.button,
    color: '#FFFFFF',
  },
});
