import React from 'react';
import { StoryMoment } from '@/components/StoryMoment';
import { BlueprintColors } from '@/constants/theme';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

const illustration = require('@/attached_assets/generated_images/digital_dollar_phone_illustration.png');

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function StoryWhatIsDigitalDollar({ topPadding = 0, footerProps }: Props) {
  return (
    <StoryMoment
      question="What exactly is a digital dollar?"
      answer="It's real money that lives on your phone instead of your pocket."
      detail="Just like the dollars in your bank account, but faster to send and always with you. One digital dollar equals one real dollar."
      icon="dollar-sign"
      iconColor={BlueprintColors.azure}
      illustration={illustration}
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
