import React from 'react';
import { StoryMoment } from '@/components/StoryMoment';
import { BlueprintColors } from '@/constants/theme';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const illustration = require('@/attached_assets/generated_images/wallet_storage_phone_illustration.png');

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function StoryWhereDoesItLive({ topPadding = 0, footerProps }: Props) {
  return (
    <StoryMoment
      question="Where does my money live?"
      answer="Right here, in this wallet. It goes wherever your phone goes."
      detail="No bank needed. No waiting. Your money is yours, and it's always accessible."
      icon="smartphone"
      iconColor={BlueprintColors.cyan}
      illustration={illustration}
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
