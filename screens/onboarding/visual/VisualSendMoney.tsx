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
      label="Send"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
