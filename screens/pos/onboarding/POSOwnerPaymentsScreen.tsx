import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius, BlueprintColors } from '@/constants/theme';

interface POSOwnerPaymentsScreenProps {
  mode: 'stablecoin' | 'bch';
}

export default function POSOwnerPaymentsScreen({ mode }: POSOwnerPaymentsScreenProps) {
  const { isDark } = useTheme();

  const primaryTextColor = isDark ? BlueprintColors.paper : BlueprintColors.ink;
  const secondaryTextColor = isDark ? BlueprintColors.frost : BlueprintColors.graphite;
  const cardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const cardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const stablecoinContent = {
    title: 'Accept Digital Dollars',
    subtitle: 'Start receiving payments from customers with digital wallets',
    features: [
      {
        icon: 'zap',
        title: 'Instant Settlement',
        description: 'Funds arrive in your cash register within seconds, not days like credit cards.',
      },
      {
        icon: 'dollar-sign',
        title: 'Stable Value',
        description: 'Digital dollars maintain their value - $1 is always $1, no price volatility.',
      },
      {
        icon: 'shield',
        title: 'Secure & Protected',
        description: 'Your cash register is protected with multi-layer security controls.',
      },
      {
        icon: 'percent',
        title: 'Lower Fees',
        description: 'Save on transaction fees compared to traditional payment processors.',
      },
    ],
  };

  const bchContent = {
    title: 'Accept BCH Payments',
    subtitle: 'Receive Bitcoin Cash payments with on-chain settlement',
    features: [
      {
        icon: 'box',
        title: 'On-Chain Settlement',
        description: 'Transactions are confirmed on the Bitcoin Cash blockchain within 1-2 blocks.',
      },
      {
        icon: 'lock',
        title: 'P2SH Smart Contracts',
        description: 'Your vault uses Pay-to-Script-Hash for programmable access control.',
      },
      {
        icon: 'key',
        title: 'UTXO Model',
        description: 'Funds are managed as Unspent Transaction Outputs with Badge NFT authorization.',
      },
      {
        icon: 'activity',
        title: 'Covenant Protection',
        description: 'Smart contracts enforce spending rules and badge-based access limits.',
      },
    ],
  };

  const content = mode === 'stablecoin' ? stablecoinContent : bchContent;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={[styles.headerIcon, { backgroundColor: 'rgba(45, 157, 120, 0.15)' }]}>
          <Feather name="credit-card" size={32} color={BlueprintColors.success} />
        </View>
        
        <Text style={[styles.title, { color: primaryTextColor }]}>{content.title}</Text>
        <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
          {content.subtitle}
        </Text>

        <View style={styles.featuresContainer}>
          {content.features.map((feature, index) => (
            <View 
              key={index} 
              style={[
                styles.featureCard, 
                { 
                  backgroundColor: cardBackground,
                  borderColor: cardBorder,
                  borderWidth: 1,
                }
              ]}
            >
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(74, 144, 217, 0.15)' }]}>
                <Feather name={feature.icon as any} size={20} color={BlueprintColors.azure} />
              </View>
              <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: primaryTextColor }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: secondaryTextColor }]}>
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing['3xl'],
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
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: 0, // Fixed: was negative, caused clipping
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },
  featuresContainer: {
    width: '100%',
    gap: Spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    flexShrink: 0,
  },
  featureContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  featureDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
});
