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
      label="Backup"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
