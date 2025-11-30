import React from 'react';
import { StoryMoment } from '@/components/StoryMoment';
import { BlueprintColors } from '@/constants/theme';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const illustration = require('@/attached_assets/generated_images/backup_recovery_protection_illustration.png');

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function StoryWhatIfILosePhone({ topPadding = 0, footerProps }: Props) {
  return (
    <StoryMoment
      question="What if I lose my phone?"
      answer="We'll help you create a backup. Write down a few words, keep them safe, and you can always recover your money."
      detail="It's like a master key. Even if your phone is gone, your backup brings everything back on a new device."
      icon="shield"
      iconColor={BlueprintColors.frost}
      illustration={illustration}
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
