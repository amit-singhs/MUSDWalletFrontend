import React from 'react';
import { VisualOnboardingScreen } from '@/components/VisualOnboardingScreen';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function VisualSendMoney({ topPadding = 0, footerProps }: Props) {
  return (
    <VisualOnboardingScreen
      illustrationType="send"
      label="Send Money"
      subLabel="Tap, scan, done"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
