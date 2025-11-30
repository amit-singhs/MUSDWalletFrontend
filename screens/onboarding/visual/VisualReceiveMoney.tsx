import React from 'react';
import { VisualOnboardingScreen } from '@/components/VisualOnboardingScreen';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function VisualReceiveMoney({ topPadding = 0, footerProps }: Props) {
  return (
    <VisualOnboardingScreen
      illustrationType="receive"
      label="Get Money"
      subLabel="Show your code, receive instantly"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
