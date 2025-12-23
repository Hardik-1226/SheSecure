// Utility to play alert beep sound
import { Audio } from 'expo-av';

export async function playAlertBeep(): Promise<void> {
  try {
    // Request audio permissions
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    // Use a simple online alert sound (Google's sound library)
    const alertSoundUrl = 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg';
    
    const { sound } = await Audio.Sound.createAsync(
      { uri: alertSoundUrl },
      { shouldPlay: true, volume: 1.0 },
      (status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      }
    );
    
    // Auto-cleanup after 3 seconds
    setTimeout(() => {
      sound.unloadAsync().catch(() => {});
    }, 3000);
  } catch (error) {
    console.log('Sound playback not available:', error);
    // Continue without sound - UI notification will still show
  }
}

export default playAlertBeep;
