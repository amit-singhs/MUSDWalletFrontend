import React from 'react';
import { VisualOnboardingScreen } from '@/components/VisualOnboardingScreen';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function VisualMoneyLivesHere({ topPadding = 0, footerProps }: Props) {
  return (
    <VisualOnboardingScreen
      illustrationType="money-lives-here"
      label="Your Wallet"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
