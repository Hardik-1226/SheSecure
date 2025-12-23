// Audio service for playing alert sounds
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let beepSound: Audio.Sound | null = null;

export async function playAlertBeep(): Promise<void> {
  try {
    // Stop any existing sound
    if (beepSound) {
      await beepSound.unloadAsync();
    }

    // Haptic feedback for immediate feedback
    if (Platform.OS !== 'web') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      // Play multiple haptic pulses for beep effect
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 100);
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, 200);
    }

    // For production, you would use a local beep sound file
    // Example: const { sound } = await Audio.Sound.createAsync(require('@/assets/sounds/beep.mp3'));
    // For now, we rely on haptics for the beep effect
    
    console.log('🔔 Alert beep played');
  } catch (error) {
    console.error('Error playing alert beep:', error);
  }
}

export async function stopAllSounds(): Promise<void> {
  try {
    if (beepSound) {
      await beepSound.stopAsync();
      await beepSound.unloadAsync();
      beepSound = null;
    }
  } catch (error) {
    console.error('Error stopping sounds:', error);
  }
}

export default {
  playAlertBeep,
  stopAllSounds,
};

