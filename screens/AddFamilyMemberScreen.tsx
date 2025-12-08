import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors, BlueprintColors, Spacing, BorderRadius, Typography } from '@/constants/theme';
import { ScreenKeyboardAwareScrollView } from '@/components/ScreenKeyboardAwareScrollView';
import { SenderLocation } from '@/utils/onboardingData';
import { HomeStackParamList } from '@/navigation/HomeStackNavigator';
import { useApp } from '@/contexts/AppContext';

type Props = NativeStackScreenProps<HomeStackParamList, 'AddFamily'>;

interface LocationOption {
  value: SenderLocation;
  label: string;
  icon: 'flag' | 'globe';
}

const LOCATION_OPTIONS: LocationOption[] = [
  { value: 'united_states', label: 'United States', icon: 'flag' },
  { value: 'united_kingdom', label: 'United Kingdom', icon: 'flag' },
  { value: 'canada', label: 'Canada', icon: 'flag' },
  { value: 'europe', label: 'Europe', icon: 'globe' },
  { value: 'gulf_states', label: 'Gulf States (UAE, Saudi, Qatar)', icon: 'globe' },
  { value: 'other', label: 'Somewhere else', icon: 'globe' },
];

export default function AddFamilyMemberScreen({ navigation }: Props) {
  const { addFamilyContact } = useApp();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<SenderLocation | null>(null);

  const colors = Colors.dark;
  const primaryTextColor = BlueprintColors.paper;
  const secondaryTextColor = BlueprintColors.frost;
  const cardBg = `${BlueprintColors.midnight}CC`;
  const cardBorder = `${BlueprintColors.cyan}30`;
  const inputBg = `${BlueprintColors.midnight}`;

  const isValid = name.trim().length > 0 && selectedLocation !== null;

  const handleSubmit = async () => {
    if (isValid && selectedLocation) {
      await addFamilyContact({
        name: name.trim(),
        relationship: relationship.trim() || undefined,
        location: selectedLocation,
      });
      navigation.goBack();
    }
  };

  const handleSelectLocation = (location: SenderLocation) => {
    setSelectedLocation(location);
  };

  return (
    <ScreenKeyboardAwareScrollView
      contentContainerStyle={styles.contentContainer}
    >
      <Animated.View 
        entering={FadeInDown.delay(100).springify()}
        style={styles.headerContainer}
      >
        <Text style={[styles.headline, { color: primaryTextColor }]}>
          Add a family member
        </Text>
        <Text style={[styles.subtext, { color: secondaryTextColor }]}>
          Someone who sends you money from abroad
        </Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(200).springify()}
        style={styles.inputSection}
      >
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: secondaryTextColor }]}>
            Their name
          </Text>
          <TextInput
            style={[
              styles.textInput,
              { 
                backgroundColor: inputBg,
                borderColor: cardBorder,
                color: primaryTextColor,
              },
            ]}
            placeholder="e.g., Emeka"
            placeholderTextColor={secondaryTextColor}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: secondaryTextColor }]}>
            Relationship (optional)
          </Text>
          <TextInput
            style={[
              styles.textInput,
              { 
                backgroundColor: inputBg,
                borderColor: cardBorder,
                color: primaryTextColor,
              },
            ]}
            placeholder="e.g., Brother, Sister, Uncle"
            placeholderTextColor={secondaryTextColor}
            value={relationship}
            onChangeText={setRelationship}
            autoCapitalize="words"
          />
        </View>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(300).springify()}
        style={styles.locationSection}
      >
        <Text style={[styles.inputLabel, { color: secondaryTextColor }]}>
          Where do they live?
        </Text>
        
        <View style={styles.locationOptions}>
          {LOCATION_OPTIONS.map((option, index) => {
            const isSelected = selectedLocation === option.value;
            return (
              <Animated.View
                key={option.value}
                entering={FadeInUp.delay(350 + index * 50).springify()}
              >
                <Pressable
                  style={({ pressed }) => [
                    styles.locationOption,
                    { 
                      backgroundColor: pressed ? `${colors.primary}15` : cardBg,
                      borderColor: isSelected ? colors.primary : cardBorder,
                      borderWidth: isSelected ? 1.5 : 1,
                    },
                  ]}
                  onPress={() => handleSelectLocation(option.value)}
                >
                  <View 
                    style={[
                      styles.locationIcon, 
                      { backgroundColor: isSelected ? `${colors.primary}20` : `${BlueprintColors.steel}40` },
                    ]}
                  >
                    <Feather 
                      name={option.icon} 
                      size={18} 
                      color={isSelected ? colors.primary : secondaryTextColor} 
                    />
                  </View>
                  <Text 
                    style={[
                      styles.locationLabel, 
                      { color: isSelected ? primaryTextColor : secondaryTextColor },
                    ]}
                  >
                    {option.label}
                  </Text>
                  {isSelected ? (
                    <Feather name="check-circle" size={20} color={colors.primary} />
                  ) : (
                    <View style={[styles.radioOuter, { borderColor: cardBorder }]}>
                      <View style={styles.radioInner} />
                    </View>
                  )}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(650).springify()}
        style={styles.buttonContainer}
      >
        <Pressable
          style={[
            styles.button, 
            { 
              backgroundColor: isValid ? colors.primary : `${colors.primary}40`,
            },
          ]}
          onPress={handleSubmit}
          disabled={!isValid}
        >
          <Text style={[styles.buttonText, { opacity: isValid ? 1 : 0.6 }]}>
            Add family member
          </Text>
          <Feather 
            name="user-plus" 
            size={20} 
            color="#FFFFFF" 
            style={{ opacity: isValid ? 1 : 0.6 }}
          />
        </Pressable>
      </Animated.View>
    </ScreenKeyboardAwareScrollView>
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
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  inputLabel: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  textInput: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    ...Typography.bodyLarge,
  },
  locationSection: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  locationOptions: {
    gap: Spacing.sm,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationLabel: {
    flex: 1,
    ...Typography.body,
    fontWeight: '500',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 0,
    height: 0,
  },
  buttonContainer: {
    paddingTop: Spacing.lg,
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
