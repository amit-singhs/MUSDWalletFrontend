import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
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
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenScrollView } from '@/components/ScreenScrollView';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography, Animation } from '@/constants/theme';
import { HomeStackParamList } from '@/navigation/HomeStackNavigator';
import { useApp } from '@/contexts/AppContext';

type Props = NativeStackScreenProps<HomeStackParamList, 'EvangelismToolkit'>;

interface MessageItem {
  title: string;
  message: string;
}

interface TalkingPoint {
  question: string;
  answer: string;
}

const TALKING_POINTS: TalkingPoint[] = [
  {
    question: 'Is it safe?',
    answer: 'Yes! It uses the same blockchain technology that major companies trust. Your money is always in your control.',
  },
  {
    question: "What's the catch?",
    answer: "There's no catch. We're cutting out the middlemen like Western Union who charge fees. That's how we both save.",
  },
  {
    question: 'How do you get the money out?',
    answer: "I can sell the dollars through the app's marketplace whenever I need local currency. Or I can just keep them as dollars - they hold their value better.",
  },
  {
    question: 'What if something goes wrong?',
    answer: 'I control my money at all times. It\'s actually safer than a bank account because no one can freeze it or take it.',
  },
];

function MessageCard({ 
  item, 
  index, 
  onCopy 
}: { 
  item: MessageItem; 
  index: number; 
  onCopy: (text: string) => void;
}) {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

  const handleCopy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCopy(item.message);
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCopy(item.message);
  };

  return (
    <Animated.View
      entering={FadeInUp.delay(200 + index * 100).springify()}
      style={[
        styles.messageCard,
        { 
          backgroundColor: cardBg,
          borderColor: cardBorder,
        },
      ]}
    >
      <View style={styles.messageHeader}>
        <View style={[styles.messageIconContainer, { backgroundColor: `${colors.primary}20` }]}>
          <Feather name="message-circle" size={18} color={colors.primary} />
        </View>
        <Text style={[styles.messageTitle, { color: primaryTextColor }]}>
          {item.title}
        </Text>
      </View>
      
      <Text style={[styles.messageText, { color: secondaryTextColor }]}>
        {item.message}
      </Text>

      <View style={styles.messageActions}>
        <Pressable
          style={[styles.actionButton, { backgroundColor: `${colors.primary}20` }]}
          onPress={handleCopy}
        >
          <Feather name="copy" size={16} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.primary }]}>Copy</Text>
        </Pressable>
        
        <Pressable
          style={[styles.actionButton, { backgroundColor: `${colors.primary}20` }]}
          onPress={handleShare}
        >
          <Feather name="share" size={16} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.primary }]}>Share</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

function TalkingPointCard({ item, index }: { item: TalkingPoint; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const rotation = useSharedValue(0);
  const height = useSharedValue(0);

  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;

  const toggleExpand = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsExpanded(!isExpanded);
    rotation.value = withSpring(isExpanded ? 0 : 1, { 
      damping: Animation.spring.damping, 
      stiffness: Animation.spring.stiffness 
    });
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
      entering={FadeInUp.delay(400 + index * 80).springify()}
    >
      <Pressable
        style={[
          styles.talkingPointCard,
          { 
            backgroundColor: cardBg,
            borderColor: isExpanded ? colors.primary : cardBorder,
          },
        ]}
        onPress={toggleExpand}
      >
        <View style={styles.questionRow}>
          <View style={[styles.iconContainer, { backgroundColor: `${BlueprintColors.warning}20` }]}>
            <Feather name="help-circle" size={20} color={BlueprintColors.warning} />
          </View>
          <Text style={[styles.questionText, { color: primaryTextColor }]}>
            "{item.question}"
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

function MathComparisonCard() {
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;
  const accentColor = BlueprintColors.azure;
  const successColor = Colors.dark.success;

  return (
    <Animated.View
      entering={FadeInUp.delay(600).springify()}
      style={[
        styles.mathCard,
        { 
          backgroundColor: cardBg,
          borderColor: cardBorder,
        },
      ]}
    >
      <View style={styles.comparisonSection}>
        <View style={[styles.comparisonHeader, { backgroundColor: `${BlueprintColors.error}15` }]}>
          <Feather name="x-circle" size={18} color={BlueprintColors.error} />
          <Text style={[styles.comparisonTitle, { color: BlueprintColors.error }]}>
            Western Union ($100 sent)
          </Text>
        </View>
        <View style={styles.comparisonDetails}>
          <View style={styles.comparisonRow}>
            <Text style={[styles.comparisonLabel, { color: secondaryTextColor }]}>
              Transfer fees
            </Text>
            <Text style={[styles.comparisonValue, { color: BlueprintColors.error }]}>
              -$12
            </Text>
          </View>
          <View style={styles.comparisonRow}>
            <Text style={[styles.comparisonLabel, { color: secondaryTextColor }]}>
              Bad exchange rate
            </Text>
            <Text style={[styles.comparisonValue, { color: BlueprintColors.error }]}>
              -$5
            </Text>
          </View>
          <View style={[styles.comparisonRow, styles.totalRow]}>
            <Text style={[styles.comparisonLabel, { color: primaryTextColor, fontWeight: '600' }]}>
              You receive
            </Text>
            <Text style={[styles.comparisonValue, { color: primaryTextColor, fontWeight: '600' }]}>
              ~$83
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.comparisonSection}>
        <View style={[styles.comparisonHeader, { backgroundColor: `${successColor}15` }]}>
          <Feather name="check-circle" size={18} color={successColor} />
          <Text style={[styles.comparisonTitle, { color: successColor }]}>
            BlueDollar ($100 sent)
          </Text>
        </View>
        <View style={styles.comparisonDetails}>
          <View style={styles.comparisonRow}>
            <Text style={[styles.comparisonLabel, { color: secondaryTextColor }]}>
              Fees
            </Text>
            <Text style={[styles.comparisonValue, { color: successColor }]}>
              $0
            </Text>
          </View>
          <View style={[styles.comparisonRow, styles.totalRow]}>
            <Text style={[styles.comparisonLabel, { color: primaryTextColor, fontWeight: '600' }]}>
              You receive
            </Text>
            <Text style={[styles.comparisonValue, { color: successColor, fontWeight: '600' }]}>
              $100
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.savingsBox, { backgroundColor: `${accentColor}20`, borderColor: `${accentColor}40` }]}>
        <View style={styles.savingsRow}>
          <Feather name="trending-up" size={20} color={accentColor} />
          <Text style={[styles.savingsText, { color: accentColor }]}>
            Save $17 every time you send $100
          </Text>
        </View>
        <Text style={[styles.savingsSubtext, { color: BlueprintColors.frost }]}>
          $200/month = $34/month savings = $408/year
        </Text>
      </View>
    </Animated.View>
  );
}

function CopiedToast({ visible }: { visible: boolean }) {
  if (!visible) return null;
  
  return (
    <Animated.View
      entering={FadeInUp.springify()}
      style={styles.toast}
    >
      <Feather name="check" size={16} color="#FFFFFF" />
      <Text style={styles.toastText}>Copied to clipboard</Text>
    </Animated.View>
  );
}

export default function EvangelismToolkitScreen({ route }: Props) {
  const [showToast, setShowToast] = useState(false);
  const { dollarName, familyContacts } = useApp();
  
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;

  const contactId = route.params?.contactId;
  const familyContact = contactId 
    ? familyContacts.find(c => c.id === contactId) 
    : familyContacts[0];
  const contactName = familyContact?.name || 'family';
  const displayDollarName = dollarName || 'your-name';

  const messages: MessageItem[] = [
    {
      title: 'The Intro Message',
      message: `Hey! I found a way for us to save money on transfers. Instead of using Western Union, you can send me dollars directly through an app called BlueDollar. I get to keep 100% of what you send - no fees eating into it. My dollar name is ${displayDollarName}. Want me to show you how it works?`,
    },
    {
      title: 'The Follow-up',
      message: `Did you get a chance to look at that app? It's really simple - you just download it and send to my dollar name: ${displayDollarName}. Let me know if you have any questions!`,
    },
    {
      title: 'The Reminder',
      message: `Just checking in! Whenever you're ready to try sending money through BlueDollar, I'm here. My dollar name: ${displayDollarName}`,
    },
  ];

  const handleCopy = useCallback(async (text: string) => {
    await Clipboard.setStringAsync(text);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  }, []);

  return (
    <ScreenScrollView>
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.headerContainer}
      >
        <Text style={[styles.headline, { color: primaryTextColor }]}>
          Convince {contactName === 'family' ? 'your family' : contactName}
        </Text>
        <Text style={[styles.subheadline, { color: secondaryTextColor }]}>
          Ready-to-send messages and answers to common questions
        </Text>
      </Animated.View>

      <View style={styles.section}>
        <Animated.View
          entering={FadeInUp.delay(150).springify()}
          style={styles.sectionHeader}
        >
          <View style={[styles.sectionIconContainer, { backgroundColor: `${colors.primary}20` }]}>
            <Feather name="send" size={18} color={colors.primary} />
          </View>
          <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>
            Share with {contactName}
          </Text>
        </Animated.View>
        
        <View style={styles.messagesContainer}>
          {messages.map((item, index) => (
            <MessageCard 
              key={index} 
              item={item} 
              index={index} 
              onCopy={handleCopy}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Animated.View
          entering={FadeInUp.delay(350).springify()}
          style={styles.sectionHeader}
        >
          <View style={[styles.sectionIconContainer, { backgroundColor: `${BlueprintColors.warning}20` }]}>
            <Feather name="message-square" size={18} color={BlueprintColors.warning} />
          </View>
          <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>
            Talking Points
          </Text>
        </Animated.View>
        <Text style={[styles.sectionSubtitle, { color: secondaryTextColor }]}>
          Answers to questions they might ask
        </Text>
        
        <View style={styles.talkingPointsContainer}>
          {TALKING_POINTS.map((item, index) => (
            <TalkingPointCard key={index} item={item} index={index} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Animated.View
          entering={FadeInUp.delay(550).springify()}
          style={styles.sectionHeader}
        >
          <View style={[styles.sectionIconContainer, { backgroundColor: `${BlueprintColors.azure}20` }]}>
            <Feather name="bar-chart-2" size={18} color={BlueprintColors.azure} />
          </View>
          <Text style={[styles.sectionTitle, { color: primaryTextColor }]}>
            The Math
          </Text>
        </Animated.View>
        <Text style={[styles.sectionSubtitle, { color: secondaryTextColor }]}>
          Show them the numbers
        </Text>
        
        <MathComparisonCard />
      </View>

      <CopiedToast visible={showToast} />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    marginBottom: Spacing.xl,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    marginBottom: Spacing.sm,
  },
  subheadline: {
    ...Typography.body,
    lineHeight: 22,
  },
  section: {
    marginBottom: Spacing['2xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    ...Typography.titleMedium,
    flex: 1,
  },
  sectionSubtitle: {
    ...Typography.bodySmall,
    marginBottom: Spacing.lg,
    marginLeft: 48,
  },
  messagesContainer: {
    gap: Spacing.md,
  },
  messageCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  messageIconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageTitle: {
    ...Typography.h4,
    flex: 1,
  },
  messageText: {
    ...Typography.body,
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
  messageActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  actionButtonText: {
    ...Typography.buttonSmall,
  },
  talkingPointsContainer: {
    gap: Spacing.md,
  },
  talkingPointCard: {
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
  mathCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  comparisonSection: {
    marginBottom: Spacing.md,
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  comparisonTitle: {
    ...Typography.h4,
    flex: 1,
  },
  comparisonDetails: {
    paddingLeft: Spacing.sm,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  totalRow: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: `${BlueprintColors.cyan}20`,
  },
  comparisonLabel: {
    ...Typography.body,
  },
  comparisonValue: {
    ...Typography.body,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: `${BlueprintColors.cyan}20`,
    marginVertical: Spacing.md,
  },
  savingsBox: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  savingsText: {
    ...Typography.h3,
  },
  savingsSubtext: {
    ...Typography.bodySmall,
    textAlign: 'center',
  },
  toast: {
    position: 'absolute',
    bottom: Spacing['3xl'],
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dark.success,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
  },
  toastText: {
    ...Typography.buttonSmall,
    color: '#FFFFFF',
  },
});
