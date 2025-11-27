import { useCallback, useState, useEffect, useRef } from 'react';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const CELEBRATION_SOUND_URL = 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3';

export function useCelebration() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [shouldPlay, setShouldPlay] = useState(false);
  const hasPlayedRef = useRef(false);
  
  const player = useAudioPlayer(CELEBRATION_SOUND_URL);

  useEffect(() => {
    if (shouldPlay && player && !hasPlayedRef.current) {
      hasPlayedRef.current = true;
      player.play();
    }
  }, [shouldPlay, player]);

  const celebrate = useCallback(async () => {
    setShowConfetti(true);
    hasPlayedRef.current = false;
    setShouldPlay(true);

    if (Platform.OS !== 'web') {
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (e) {
      }
    }
  }, []);

  const hideConfetti = useCallback(() => {
    setShowConfetti(false);
  }, []);

  const reset = useCallback(() => {
    setShowConfetti(false);
    setShouldPlay(false);
    hasPlayedRef.current = false;
    if (player) {
      player.seekTo(0);
    }
  }, [player]);

  return {
    showConfetti,
    celebrate,
    hideConfetti,
    reset,
  };
}
