import React from 'react';
import { StoryMoment } from '@/components/StoryMoment';
import type { FooterProps } from '@/navigation/OnboardingNavigator';

interface Props {
  topPadding?: number;
  footerProps?: FooterProps;
}

export default function StoryHowDoIGetSome({ topPadding = 0, footerProps }: Props) {
  return (
    <StoryMoment
      question="How do I get digital dollars?"
      answer="Someone sends them to you. You share your address, they send, you receive."
      detail="It's like giving someone your phone number so they can text you. Show your QR code, and they can send you money instantly."
      icon="arrow-down-circle"
      iconColor="#8B5CF6"
      topPadding={topPadding}
      footerProps={footerProps}
    />
  );
}
