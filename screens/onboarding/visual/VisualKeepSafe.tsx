import React from 'react';
import { VisualOnboardingScreen } from '@/components/VisualOnboardingScreen';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function VisualKeepSafe({ topPadding = 0, footerProps }: Props) {
  return (
    <VisualOnboardingScreen
      illustrationType="keep-safe"
      label="Keep It Safe"
      subLabel="Backup protects your money"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
