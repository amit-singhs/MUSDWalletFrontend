import React from 'react';
import { StoryMoment } from '@/components/StoryMoment';
import { BlueprintColors } from '@/constants/theme';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const illustration = require('@/attached_assets/generated_images/sending_money_flow_illustration.png');

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function StoryHowDoISendIt({ topPadding = 0, footerProps }: Props) {
  return (
    <StoryMoment
      question="How do I send money to someone?"
      answer="Scan their code, type the amount, tap send. Done in seconds."
      detail="Faster than Venmo. Cheaper than a wire. No app-to-app restrictions. Anyone with a wallet can receive."
      icon="send"
      iconColor={BlueprintColors.navy}
      illustration={illustration}
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
