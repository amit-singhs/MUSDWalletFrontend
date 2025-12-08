import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';

interface Props {
  onContinue: (phoneNumber: string) => void;
}

interface CountryCode {
  code: string;
  dialCode: string;
  flag: string;
  name: string;
}

const COUNTRY_CODES: CountryCode[] = [
  { code: 'NG', dialCode: '+234', flag: '\u{1F1F3}\u{1F1EC}', name: 'Nigeria' },
  { code: 'KE', dialCode: '+254', flag: '\u{1F1F0}\u{1F1EA}', name: 'Kenya' },
  { code: 'PH', dialCode: '+63', flag: '\u{1F1F5}\u{1F1ED}', name: 'Philippines' },
  { code: 'PK', dialCode: '+92', flag: '\u{1F1F5}\u{1F1F0}', name: 'Pakistan' },
  { code: 'GH', dialCode: '+233', flag: '\u{1F1EC}\u{1F1ED}', name: 'Ghana' },
];

export default function PhoneInputScreen({ onContinue }: Props) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const insets = useSafeAreaInsets();

  const Container = Platform.OS === 'web' ? ScrollView : KeyboardAwareScrollView;
  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;
  const inputBg = `${BlueprintColors.midnight}`;

  const isValidPhone = phoneNumber.length >= 7 && phoneNumber.length <= 15;

  const handleContinue = () => {
    if (isValidPhone) {
      onContinue(`${selectedCountry.dialCode}${phoneNumber}`);
    }
  };

  const selectCountry = (country: CountryCode) => {
    setSelectedCountry(country);
    setShowCountryPicker(false);
  };

  return (
    <Container
      style={{ flex: 1, backgroundColor: 'transparent' }}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.xl,
        }
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.headerContainer}
      >
        <Text style={[styles.headline, { color: primaryTextColor }]}>
          What's your phone number?
        </Text>
        <Text style={[styles.subtext, { color: secondaryTextColor }]}>
          We'll use this to notify you when money arrives.
        </Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(200).springify()}
        style={styles.inputSection}
      >
        <View style={styles.phoneInputContainer}>
          <Pressable
            style={[
              styles.countrySelector,
              { 
                backgroundColor: cardBg,
                borderColor: showCountryPicker ? colors.primary : cardBorder,
              },
            ]}
            onPress={() => setShowCountryPicker(!showCountryPicker)}
          >
            <Text style={styles.flag}>{selectedCountry.flag}</Text>
            <Text style={[styles.dialCode, { color: primaryTextColor }]}>
              {selectedCountry.dialCode}
            </Text>
            <Feather 
              name={showCountryPicker ? 'chevron-up' : 'chevron-down'} 
              size={16} 
              color={secondaryTextColor} 
            />
          </Pressable>

          <TextInput
            style={[
              styles.phoneInput,
              { 
                backgroundColor: inputBg,
                borderColor: cardBorder,
                color: primaryTextColor,
              },
            ]}
            placeholder="Phone number"
            placeholderTextColor={secondaryTextColor}
            value={phoneNumber}
            onChangeText={(text) => setPhoneNumber(text.replace(/[^0-9]/g, ''))}
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        {showCountryPicker ? (
          <Animated.View 
            entering={FadeInUp.duration(200)}
            style={[styles.countryList, { backgroundColor: cardBg, borderColor: cardBorder }]}
          >
            {COUNTRY_CODES.map((country) => (
              <Pressable
                key={country.code}
                style={[
                  styles.countryOption,
                  selectedCountry.code === country.code && { backgroundColor: `${colors.primary}15` },
                ]}
                onPress={() => selectCountry(country)}
              >
                <Text style={styles.flag}>{country.flag}</Text>
                <Text style={[styles.countryName, { color: primaryTextColor }]}>
                  {country.name}
                </Text>
                <Text style={[styles.dialCode, { color: secondaryTextColor }]}>
                  {country.dialCode}
                </Text>
                {selectedCountry.code === country.code ? (
                  <Feather name="check" size={18} color={colors.primary} />
                ) : null}
              </Pressable>
            ))}
          </Animated.View>
        ) : null}
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(300).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[
            styles.button, 
            { 
              backgroundColor: isValidPhone ? colors.primary : `${colors.primary}40`,
            },
          ]}
          onPress={handleContinue}
          disabled={!isValidPhone}
        >
          <Text style={[styles.buttonText, { opacity: isValidPhone ? 1 : 0.6 }]}>
            Continue
          </Text>
          <Feather 
            name="arrow-right" 
            size={20} 
            color="#FFFFFF" 
            style={{ opacity: isValidPhone ? 1 : 0.6 }}
          />
        </Pressable>
      </Animated.View>
    </Container>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },
  headerContainer: {
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  headline: {
    ...Typography.displayMedium,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'left',
  },
  subtext: {
    ...Typography.bodyLarge,
    lineHeight: 26,
  },
  inputSection: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  flag: {
    fontSize: 20,
  },
  dialCode: {
    ...Typography.body,
    fontWeight: '500',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    ...Typography.bodyLarge,
  },
  countryList: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  countryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  countryName: {
    flex: 1,
    ...Typography.body,
    fontWeight: '500',
  },
  buttonContainer: {
    paddingTop: Spacing.xl,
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
