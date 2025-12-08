import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const POS_ONBOARDING_ROLE_KEY = '@musd_pos_onboarding_role';

interface POSRoleScreenProps {
  onContinue?: () => void;
}

export default function POSRoleScreen({ onContinue }: POSRoleScreenProps) {
  const { isDark } = useTheme();
  const [selectedRole, setSelectedRole] = useState<'owner' | 'employee'>('owner');

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const handleRoleSelect = async (role: 'owner' | 'employee') => {
    setSelectedRole(role);
    try {
      await AsyncStorage.setItem(POS_ONBOARDING_ROLE_KEY, role);
    } catch (error) {
      console.error('Error saving POS onboarding role:', error);
    }
  };

  const renderRoleCard = (
    role: 'owner' | 'employee',
    title: string,
    description: string,
    icon: string,
    features: string[]
  ) => {
    const isSelected = selectedRole === role;
    const roleColors = role === 'owner' 
      ? { bg: BlueprintColors.azure, light: 'rgba(74, 144, 217, 0.15)' }
      : { bg: BlueprintColors.cyan, light: 'rgba(126, 200, 227, 0.15)' };
    
    return (
      <Pressable
        onPress={() => handleRoleSelect(role)}
        style={({ pressed }) => [
          styles.roleCard,
          {
            backgroundColor: isSelected ? roleColors.bg : cardBackground,
            borderColor: isSelected ? roleColors.bg : cardBorder,
            borderWidth: 2,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.roleHeader}>
          <View style={[styles.roleIconContainer, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : roleColors.light }]}>
            <Feather name={icon as any} size={28} color={isSelected ? '#FFFFFF' : roleColors.bg} />
          </View>
          <View style={styles.radioCircle}>
            <View
              style={[
                styles.radioOuter,
                { borderColor: isSelected ? '#FFFFFF' : cardBorder },
              ]}
            >
              {isSelected && <View style={styles.radioInner} />}
            </View>
          </View>
        </View>
        
        <Text style={[
          styles.roleTitle,
          { color: isSelected ? '#FFFFFF' : primaryTextColor }
        ]}>
          {title}
        </Text>
        
        <Text style={[
          styles.roleDescription,
          { color: isSelected ? 'rgba(255,255,255,0.8)' : secondaryTextColor }
        ]}>
          {description}
        </Text>
        
        <View style={styles.featuresContainer}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Feather 
                name="check" 
                size={14} 
                color={isSelected ? 'rgba(255,255,255,0.9)' : BlueprintColors.success} 
              />
              <Text style={[
                styles.featureText,
                { color: isSelected ? 'rgba(255,255,255,0.9)' : secondaryTextColor }
              ]}>
                {feature}
              </Text>
            </View>
          ))}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(74, 144, 217, 0.15)' }]}>
          <Feather name="users" size={32} color={BlueprintColors.azure} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>Who is using this device?</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          We'll customize the experience based on your role
        </Text>

        <View style={styles.rolesContainer}>
          {renderRoleCard(
            'owner',
            'Store Owner',
            'Full access to all features',
            'key',
            ['Manage cash register', 'Run marketing campaigns', 'View all reports']
          )}
          
          {renderRoleCard(
            'employee',
            'Employee',
            'Focus on daily operations',
            'user',
            ['Process sales & refunds', 'View transaction history', 'Badge-based access']
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 26,
    fontWeight: '300',
    letterSpacing: 0, // Fixed: was negative, caused clipping
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing['3xl'],
    lineHeight: 24,
  },
  rolesContainer: {
    width: '100%',
    gap: Spacing.lg,
  },
  roleCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  roleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircle: {},
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  roleDescription: {
    fontSize: 14,
    marginBottom: Spacing.md,
  },
  featuresContainer: {
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: 13,
  },
});
