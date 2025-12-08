import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Linking, Platform } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { Button } from '@/components/Button';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { useApp } from '@/contexts/AppContext';
import { FamilyContact, SenderLocation } from '@/utils/onboardingData';

type RootStackParamList = {
  RequestMoney: { contactId?: string } | undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'RequestMoney'>;

const LOCATION_LABELS: Record<SenderLocation, string> = {
  united_states: 'United States',
  united_kingdom: 'United Kingdom',
  canada: 'Canada',
  europe: 'Europe',
  gulf_states: 'Gulf States',
  other: 'Other',
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  invited: { 
    label: 'Invited', 
    color: BlueprintColors.warning, 
    bgColor: `${BlueprintColors.warning}20` 
  },
  pending: { 
    label: 'Pending', 
    color: BlueprintColors.azure, 
    bgColor: `${BlueprintColors.azure}20` 
  },
  active: { 
    label: 'Active', 
    color: Colors.dark.success, 
    bgColor: `${Colors.dark.success}20` 
  },
};

function ContactCard({
  contact,
  isSelected,
  onSelect,
}: {
  contact: FamilyContact;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = isSelected ? BlueprintColors.azure : `${BlueprintColors.cyan}30`;

  const statusConfig = STATUS_CONFIG[contact.status] || STATUS_CONFIG.invited;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  return (
    <Pressable
      style={[
        styles.contactCard,
        {
          backgroundColor: cardBg,
          borderColor: cardBorder,
          borderWidth: isSelected ? 2 : 1,
        },
      ]}
      onPress={handlePress}
    >
      <View style={styles.contactHeader}>
        <View style={[styles.contactAvatar, { backgroundColor: `${BlueprintColors.azure}20` }]}>
          <Feather name="user" size={20} color={BlueprintColors.azure} />
        </View>
        <View style={styles.contactInfo}>
          <Text style={[styles.contactName, { color: primaryTextColor }]}>
            {contact.name}
          </Text>
          <View style={styles.contactMeta}>
            <Feather name="map-pin" size={12} color={secondaryTextColor} />
            <Text style={[styles.contactLocation, { color: secondaryTextColor }]}>
              {LOCATION_LABELS[contact.location] || contact.location}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>
      {isSelected ? (
        <View style={[styles.selectedIndicator, { backgroundColor: `${BlueprintColors.azure}20` }]}>
          <Feather name="check-circle" size={16} color={BlueprintColors.azure} />
          <Text style={[styles.selectedText, { color: BlueprintColors.azure }]}>
            Selected
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function CopiedToast({ visible, contactName }: { visible: boolean; contactName: string }) {
  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeInUp.springify()}
      style={styles.toast}
    >
      <Feather name="check" size={16} color="#FFFFFF" />
      <Text style={styles.toastText}>Message copied! Share it with {contactName}</Text>
    </Animated.View>
  );
}

export default function RequestMoneyScreen({ navigation, route }: Props) {
  const { familyContacts, dollarName, sendReminder } = useApp();
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showToast, setShowToast] = useState(false);

  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;
  const inputBg = BlueprintColors.midnight;

  useEffect(() => {
    const preselectedId = route.params?.contactId;
    if (preselectedId && familyContacts.some(c => c.id === preselectedId)) {
      setSelectedContactId(preselectedId);
    } else if (familyContacts.length === 1) {
      setSelectedContactId(familyContacts[0].id);
    }
  }, [route.params?.contactId, familyContacts]);

  const selectedContact = familyContacts.find(c => c.id === selectedContactId);

  const generateMessage = useCallback(() => {
    if (!selectedContact || !dollarName) return '';
    
    let message = `Hi ${selectedContact.name}, I could use some help. When you have a chance, please send to my dollar name: $${dollarName}.`;
    
    if (amount) {
      message = `Hi ${selectedContact.name}, I could use some help with $${amount}. When you have a chance, please send to my dollar name: $${dollarName}.`;
    }
    
    if (note.trim()) {
      message += ` ${note.trim()}`;
    }
    
    return message;
  }, [selectedContact, dollarName, amount, note]);

  const handleCopyMessage = useCallback(async () => {
    const message = generateMessage();
    if (!message || !selectedContact) return;

    await Clipboard.setStringAsync(message);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    sendReminder(selectedContact.id);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }, [generateMessage, selectedContact, sendReminder]);

  const handleShareWhatsApp = useCallback(async () => {
    const message = generateMessage();
    if (!message) return;

    const encoded = encodeURIComponent(message);
    const url = `whatsapp://send?text=${encoded}`;
    
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (selectedContact) sendReminder(selectedContact.id);
        await Linking.openURL(url);
      } else {
        handleCopyMessage();
      }
    } catch {
      handleCopyMessage();
    }
  }, [generateMessage, handleCopyMessage, selectedContact, sendReminder]);

  const handleShareSMS = useCallback(async () => {
    const message = generateMessage();
    if (!message) return;

    const encoded = encodeURIComponent(message);
    const url = Platform.OS === 'ios' 
      ? `sms:&body=${encoded}`
      : `sms:?body=${encoded}`;
    
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (selectedContact) sendReminder(selectedContact.id);
        await Linking.openURL(url);
      } else {
        handleCopyMessage();
      }
    } catch {
      handleCopyMessage();
    }
  }, [generateMessage, handleCopyMessage, selectedContact, sendReminder]);

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    setAmount(cleaned);
  };

  const isValid = selectedContact !== null && dollarName !== null;

  if (familyContacts.length === 0) {
    return (
      <ScreenKeyboardAwareScrollView contentContainerStyle={styles.emptyContainer}>
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.emptyContent}
        >
          <View style={[styles.emptyIcon, { backgroundColor: `${BlueprintColors.azure}20` }]}>
            <Feather name="users" size={32} color={BlueprintColors.azure} />
          </View>
          <Text style={[styles.emptyTitle, { color: primaryTextColor }]}>
            No family members yet
          </Text>
          <Text style={[styles.emptySubtext, { color: secondaryTextColor }]}>
            Add a family member who sends you money to get started
          </Text>
        </Animated.View>
      </ScreenKeyboardAwareScrollView>
    );
  }

  return (
    <ScreenKeyboardAwareScrollView contentContainerStyle={styles.contentContainer}>
      <Animated.View
        entering={FadeInDown.delay(100).springify()}
        style={styles.headerContainer}
      >
        <Text style={[styles.headline, { color: primaryTextColor }]}>
          Request Money
        </Text>
        <Text style={[styles.subtext, { color: secondaryTextColor }]}>
          Ask a family member to send you dollars
        </Text>
      </Animated.View>

      {familyContacts.length > 1 ? (
        <Animated.View
          entering={FadeInUp.delay(200).springify()}
          style={styles.section}
        >
          <Text style={[styles.sectionLabel, { color: secondaryTextColor }]}>
            Select recipient
          </Text>
          <View style={styles.contactsContainer}>
            {familyContacts.map((contact, index) => (
              <Animated.View
                key={contact.id}
                entering={FadeInUp.delay(250 + index * 50).springify()}
              >
                <ContactCard
                  contact={contact}
                  isSelected={selectedContactId === contact.id}
                  onSelect={() => setSelectedContactId(contact.id)}
                />
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      ) : null}

      <Animated.View
        entering={FadeInUp.delay(300).springify()}
        style={styles.section}
      >
        <Text style={[styles.sectionLabel, { color: secondaryTextColor }]}>
          Amount (optional)
        </Text>
        <View
          style={[
            styles.amountInputContainer,
            { backgroundColor: inputBg, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.dollarSign, { color: secondaryTextColor }]}>$</Text>
          <TextInput
            style={[styles.amountInput, { color: primaryTextColor }]}
            placeholder="0.00"
            placeholderTextColor={secondaryTextColor}
            value={amount}
            onChangeText={handleAmountChange}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>
        <Text style={[styles.inputHint, { color: secondaryTextColor }]}>
          Add context to your request
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(400).springify()}
        style={styles.section}
      >
        <Text style={[styles.sectionLabel, { color: secondaryTextColor }]}>
          Add a note (optional)
        </Text>
        <TextInput
          style={[
            styles.noteInput,
            { backgroundColor: inputBg, borderColor: cardBorder, color: primaryTextColor },
          ]}
          placeholder="e.g., For school fees, For rent..."
          placeholderTextColor={secondaryTextColor}
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={200}
          textAlignVertical="top"
        />
        <Text style={[styles.characterCount, { color: secondaryTextColor }]}>
          {note.length}/200
        </Text>
      </Animated.View>

      {selectedContact && dollarName ? (
        <Animated.View
          entering={FadeInUp.delay(500).springify()}
          style={styles.section}
        >
          <Text style={[styles.sectionLabel, { color: secondaryTextColor }]}>
            Message Preview
          </Text>
          <View
            style={[
              styles.previewCard,
              { backgroundColor: cardBg, borderColor: cardBorder },
            ]}
          >
            <View style={styles.previewHeader}>
              <Feather name="message-circle" size={16} color={BlueprintColors.azure} />
              <Text style={[styles.previewHeaderText, { color: BlueprintColors.azure }]}>
                Message to {selectedContact.name}
              </Text>
            </View>
            <Text style={[styles.previewText, { color: primaryTextColor }]}>
              {generateMessage()}
            </Text>
          </View>
        </Animated.View>
      ) : null}

      <Animated.View
        entering={FadeInUp.delay(600).springify()}
        style={styles.actionsSection}
      >
        <Button
          onPress={handleCopyMessage}
          disabled={!isValid}
          style={styles.primaryButton}
        >
          <Feather name="send" size={18} />
          <Text>Send Request</Text>
        </Button>

        <View style={styles.quickShareContainer}>
          <Text style={[styles.quickShareLabel, { color: secondaryTextColor }]}>
            Or share via
          </Text>
          <View style={styles.quickShareButtons}>
            <Pressable
              style={[
                styles.quickShareButton,
                { backgroundColor: `${Colors.dark.success}20`, opacity: isValid ? 1 : 0.5 },
              ]}
              onPress={handleShareWhatsApp}
              disabled={!isValid}
            >
              <Feather name="message-circle" size={18} color={Colors.dark.success} />
              <Text style={[styles.quickShareButtonText, { color: Colors.dark.success }]}>
                WhatsApp
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.quickShareButton,
                { backgroundColor: `${BlueprintColors.azure}20`, opacity: isValid ? 1 : 0.5 },
              ]}
              onPress={handleShareSMS}
              disabled={!isValid}
            >
              <Feather name="smartphone" size={18} color={BlueprintColors.azure} />
              <Text style={[styles.quickShareButtonText, { color: BlueprintColors.azure }]}>
                SMS
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.quickShareButton,
                { backgroundColor: `${BlueprintColors.frost}20`, opacity: isValid ? 1 : 0.5 },
              ]}
              onPress={handleCopyMessage}
              disabled={!isValid}
            >
              <Feather name="copy" size={18} color={BlueprintColors.frost} />
              <Text style={[styles.quickShareButtonText, { color: BlueprintColors.frost }]}>
                Copy
              </Text>
            </Pressable>
          </View>
        </View>
      </Animated.View>

      <CopiedToast 
        visible={showToast} 
        contactName={selectedContact?.name || 'them'} 
      />
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingBottom: Spacing['3xl'],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.titleLarge,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  headerContainer: {
    marginBottom: Spacing.xl,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    marginBottom: Spacing.sm,
  },
  subtext: {
    ...Typography.body,
    lineHeight: 22,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
  },
  contactsContainer: {
    gap: Spacing.md,
  },
  contactCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  contactName: {
    ...Typography.titleMedium,
    marginBottom: Spacing.xs,
  },
  contactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  contactLocation: {
    ...Typography.caption,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  selectedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: `${BlueprintColors.cyan}20`,
    justifyContent: 'center',
  },
  selectedText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
  },
  dollarSign: {
    ...Typography.displayMedium,
    marginRight: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    ...Typography.displayMedium,
    height: '100%',
  },
  inputHint: {
    ...Typography.caption,
    marginTop: Spacing.sm,
  },
  noteInput: {
    height: 100,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    ...Typography.body,
  },
  characterCount: {
    ...Typography.caption,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  previewCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  previewHeaderText: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewText: {
    ...Typography.body,
    lineHeight: 24,
  },
  actionsSection: {
    marginTop: Spacing.lg,
  },
  primaryButton: {
    marginBottom: Spacing.xl,
  },
  quickShareContainer: {
    alignItems: 'center',
  },
  quickShareLabel: {
    ...Typography.caption,
    marginBottom: Spacing.md,
  },
  quickShareButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
  },
  quickShareButtonText: {
    ...Typography.buttonSmall,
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
