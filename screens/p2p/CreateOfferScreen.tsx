import React, { useState } from "react";
import { View, StyleSheet, Pressable, TextInput, Switch, Text, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useP2PMarketplace, PaymentMethod, TraderRequirements } from "@/contexts/P2PMarketplaceContext";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Colors, BlueprintColors } from "@/constants/theme";
import { P2PStackParamList } from "@/navigation/P2PStackNavigator";

type NavigationProp = NativeStackNavigationProp<P2PStackParamList>;
type RouteType = RouteProp<P2PStackParamList, 'CreateOffer'>;

const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { id: 'bank_transfer', label: 'Bank Transfer', icon: 'credit-card' },
  { id: 'mobile_money', label: 'Mobile Money', icon: 'smartphone' },
  { id: 'cash', label: 'Cash Meetup', icon: 'dollar-sign' },
];

const MIN_TRADE_OPTIONS = [0, 5, 10, 25, 50, 100, 250];
const MIN_COMPLETION_OPTIONS = [0, 90, 95, 98];
const MIN_AGE_OPTIONS = [0, 7, 30, 90, 180];

export default function CreateOfferScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteType>();
  const { theme, isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const { createOffer, currentUser } = useP2PMarketplace();
  const { walletBalance } = useApp();

  const offerType = route.params?.offerType || 'sell';
  const isBuyOffer = offerType === 'buy';

  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('1520');
  const [selectedMethods, setSelectedMethods] = useState<PaymentMethod[]>(['bank_transfer']);
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [terms, setTerms] = useState('');
  
  const [requireEmail, setRequireEmail] = useState(true);
  const [requirePhone, setRequirePhone] = useState(false);
  const [requireIdentity, setRequireIdentity] = useState(false);
  const [minTrades, setMinTrades] = useState(5);
  const [minCompletion, setMinCompletion] = useState(90);
  const [minAccountAge, setMinAccountAge] = useState(0);

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBg = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const togglePaymentMethod = (method: PaymentMethod) => {
    if (selectedMethods.includes(method)) {
      if (selectedMethods.length > 1) {
        setSelectedMethods(prev => prev.filter(m => m !== method));
      }
    } else {
      setSelectedMethods(prev => [...prev, method]);
    }
  };

  const qualifyingPercent = 67;

  const handleCreate = () => {
    if (!amount || !rate || selectedMethods.length === 0) {
      return;
    }

    const requirements: TraderRequirements = {
      emailVerified: requireEmail,
      phoneVerified: requirePhone,
      identityVerified: requireIdentity,
      minTrades,
      minCompletionRate: minCompletion,
      minAccountAgeDays: minAccountAge,
    };

    createOffer({
      type: offerType,
      amount: parseFloat(amount),
      availableAmount: parseFloat(amount),
      rate: parseFloat(rate),
      currency: 'NGN',
      paymentMethods: selectedMethods,
      paymentDetails: {
        bankName,
        accountNumber,
        accountName,
      },
      terms,
      requirements,
      isPaused: false,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.goBack();
  };

  return (
    <ScreenKeyboardAwareScrollView>
      <View style={styles.container}>
        <View style={[styles.typeBanner, { backgroundColor: isBuyOffer ? `${colors.success}15` : `${colors.primary}15`, borderColor: isBuyOffer ? colors.success : colors.primary }]}>
          <Feather name={isBuyOffer ? "download" : "upload"} size={20} color={isBuyOffer ? colors.success : colors.primary} />
          <ThemedText style={[styles.typeBannerText, { color: isBuyOffer ? colors.success : colors.primary }]}>
            {isBuyOffer ? "Creating a BUY offer - you want to buy MUSD" : "Creating a SELL offer - you're listing MUSD for sale"}
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            {isBuyOffer ? "AMOUNT TO BUY" : "AMOUNT TO SELL"}
          </ThemedText>
          <View style={styles.inputRow}>
            <ThemedText style={[styles.currencySymbol, { color: primaryTextColor }]}>$</ThemedText>
            <TextInput
              style={[styles.input, { color: primaryTextColor }]}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={secondaryTextColor}
            />
          </View>
          {isBuyOffer ? null : (
            <ThemedText style={[styles.hint, { color: secondaryTextColor }]}>
              Your balance: ${walletBalance.toFixed(2)}
            </ThemedText>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            RATE
          </ThemedText>
          <View style={styles.inputRow}>
            <ThemedText style={[styles.currencySymbol, { color: primaryTextColor }]}>{"\u20A6"}</ThemedText>
            <TextInput
              style={[styles.input, { color: primaryTextColor }]}
              value={rate}
              onChangeText={setRate}
              keyboardType="decimal-pad"
              placeholder="1520"
              placeholderTextColor={secondaryTextColor}
            />
            <ThemedText style={[styles.rateLabel, { color: secondaryTextColor }]}>per $1</ThemedText>
          </View>
          <ThemedText style={[styles.hint, { color: secondaryTextColor }]}>
            Market rate now: {"\u20A6"}1,518
          </ThemedText>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            PAYMENT METHODS
          </ThemedText>
          <ThemedText style={[styles.hint, { color: secondaryTextColor, marginBottom: Spacing.sm }]}>
            {isBuyOffer ? "How will you pay naira?" : "How will you receive naira?"}
          </ThemedText>
          {PAYMENT_METHODS.map(method => (
            <Pressable
              key={method.id}
              onPress={() => togglePaymentMethod(method.id)}
              style={[
                styles.methodOption,
                { borderColor: selectedMethods.includes(method.id) ? colors.primary : cardBorder },
                selectedMethods.includes(method.id) && { backgroundColor: `${colors.primary}10` },
              ]}
            >
              <Feather 
                name={selectedMethods.includes(method.id) ? 'check-square' : 'square'}
                size={20}
                color={selectedMethods.includes(method.id) ? colors.primary : secondaryTextColor}
              />
              <Feather name={method.icon} size={20} color={primaryTextColor} />
              <ThemedText style={[styles.methodLabel, { color: primaryTextColor }]}>
                {method.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        {selectedMethods.includes('bank_transfer') ? (
          <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
              {isBuyOffer ? "YOUR BANK DETAILS (for receiving MUSD payment proof)" : "BANK DETAILS (where sellers will send payment)"}
            </ThemedText>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: secondaryTextColor }]}>Bank</ThemedText>
              <TextInput
                style={[styles.textInput, { color: primaryTextColor, borderColor: cardBorder }]}
                value={bankName}
                onChangeText={setBankName}
                placeholder="e.g. GTBank"
                placeholderTextColor={secondaryTextColor}
              />
            </View>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: secondaryTextColor }]}>Account Number</ThemedText>
              <TextInput
                style={[styles.textInput, { color: primaryTextColor, borderColor: cardBorder }]}
                value={accountNumber}
                onChangeText={setAccountNumber}
                placeholder="0123456789"
                placeholderTextColor={secondaryTextColor}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.inputLabel, { color: secondaryTextColor }]}>Account Name</ThemedText>
              <TextInput
                style={[styles.textInput, { color: primaryTextColor, borderColor: cardBorder }]}
                value={accountName}
                onChangeText={setAccountName}
                placeholder="Your name"
                placeholderTextColor={secondaryTextColor}
              />
            </View>
          </View>
        ) : null}

        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            REQUIREMENTS
          </ThemedText>
          <ThemedText style={[styles.hint, { color: secondaryTextColor, marginBottom: Spacing.md }]}>
            Who can trade with you?
          </ThemedText>

          <View style={styles.requirementRow}>
            <ThemedText style={[styles.requirementLabel, { color: primaryTextColor }]}>Email verified</ThemedText>
            <Switch value={requireEmail} onValueChange={setRequireEmail} />
          </View>
          <View style={styles.requirementRow}>
            <ThemedText style={[styles.requirementLabel, { color: primaryTextColor }]}>Phone verified</ThemedText>
            <Switch value={requirePhone} onValueChange={setRequirePhone} />
          </View>
          <View style={styles.requirementRow}>
            <ThemedText style={[styles.requirementLabel, { color: primaryTextColor }]}>Identity verified</ThemedText>
            <Switch value={requireIdentity} onValueChange={setRequireIdentity} />
          </View>

          <View style={styles.selectGroup}>
            <ThemedText style={[styles.selectLabel, { color: secondaryTextColor }]}>
              Minimum trades
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectRow}>
              {MIN_TRADE_OPTIONS.map(opt => (
                <Pressable
                  key={opt}
                  onPress={() => setMinTrades(opt)}
                  style={[
                    styles.selectOption,
                    { borderColor: minTrades === opt ? colors.primary : cardBorder },
                    minTrades === opt && { backgroundColor: `${colors.primary}15` },
                  ]}
                >
                  <ThemedText style={[styles.selectOptionText, { color: minTrades === opt ? colors.primary : primaryTextColor }]}>
                    {opt === 0 ? 'Any' : opt}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.selectGroup}>
            <ThemedText style={[styles.selectLabel, { color: secondaryTextColor }]}>
              Minimum completion rate
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectRow}>
              {MIN_COMPLETION_OPTIONS.map(opt => (
                <Pressable
                  key={opt}
                  onPress={() => setMinCompletion(opt)}
                  style={[
                    styles.selectOption,
                    { borderColor: minCompletion === opt ? colors.primary : cardBorder },
                    minCompletion === opt && { backgroundColor: `${colors.primary}15` },
                  ]}
                >
                  <ThemedText style={[styles.selectOptionText, { color: minCompletion === opt ? colors.primary : primaryTextColor }]}>
                    {opt === 0 ? 'Any' : `${opt}%`}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.selectGroup}>
            <ThemedText style={[styles.selectLabel, { color: secondaryTextColor }]}>
              Minimum account age
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectRow}>
              {MIN_AGE_OPTIONS.map(opt => (
                <Pressable
                  key={opt}
                  onPress={() => setMinAccountAge(opt)}
                  style={[
                    styles.selectOption,
                    { borderColor: minAccountAge === opt ? colors.primary : cardBorder },
                    minAccountAge === opt && { backgroundColor: `${colors.primary}15` },
                  ]}
                >
                  <ThemedText style={[styles.selectOptionText, { color: minAccountAge === opt ? colors.primary : primaryTextColor }]}>
                    {opt === 0 ? 'Any' : `${opt}d`}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={[styles.previewBadge, { backgroundColor: `${colors.primary}10` }]}>
            <Feather name="users" size={14} color={colors.primary} />
            <ThemedText style={[styles.previewText, { color: colors.primary }]}>
              Preview: {qualifyingPercent}% of users can trade with you
            </ThemedText>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <ThemedText style={[styles.sectionTitle, { color: primaryTextColor }]}>
            TERMS (OPTIONAL)
          </ThemedText>
          <TextInput
            style={[styles.termsInput, { color: primaryTextColor, borderColor: cardBorder }]}
            value={terms}
            onChangeText={setTerms}
            placeholder="e.g. Available weekdays 9am-6pm. No payment reference needed."
            placeholderTextColor={secondaryTextColor}
            multiline
            numberOfLines={3}
          />
        </View>

        <Pressable
          onPress={handleCreate}
          style={({ pressed }) => [
            styles.createButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Feather name="plus" size={20} color="#FFFFFF" />
          <Text style={styles.createButtonText}>{isBuyOffer ? "Create Buy Offer" : "Create Sell Offer"}</Text>
        </Pressable>
      </View>
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  typeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  typeBannerText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  section: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '300',
  },
  input: {
    flex: 1,
    fontSize: 28,
    fontWeight: '300',
    marginLeft: Spacing.xs,
  },
  rateLabel: {
    fontSize: 14,
  },
  hint: {
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  methodLabel: {
    fontSize: 15,
    flex: 1,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    marginBottom: Spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
  },
  requirementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  requirementLabel: {
    fontSize: 15,
  },
  selectGroup: {
    marginTop: Spacing.md,
  },
  selectLabel: {
    fontSize: 13,
    marginBottom: Spacing.xs,
  },
  selectRow: {
    flexDirection: 'row',
  },
  selectOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginRight: Spacing.xs,
  },
  selectOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.md,
  },
  previewText: {
    fontSize: 13,
    fontWeight: '500',
  },
  termsInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
});
