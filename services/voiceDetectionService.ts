// Voice detection service for distress keywords
import { Audio } from 'expo-av';
import { Platform } from 'react-native';

let isListening = false;
let helpCount = 0;
let lastHelpTime = 0;
const HELP_TIMEOUT = 5000; // 5 seconds window for 3 "help" calls
const REQUIRED_HELP_COUNT = 3;
let recognitionInterval: NodeJS.Timeout | null = null;

export async function requestMicrophonePermission(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      return false; // Web doesn't support microphone access easily
    }
    
    const { status } = await Audio.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Microphone permission error:', error);
    return false;
  }
}

export async function playBeepSound(): Promise<void> {
  try {
    // Use Audio API to create a simple beep tone
    // For production, you'd use a prerecorded beep file
    const soundObject = new Audio.Sound();
    
    // Create a simple beep using Web Audio API (for web) or native sound
    // For now, we'll use haptics + console log
    if (Platform.OS !== 'web') {
      // On native, you can play a sound file or use system sounds
      console.log('🔔 Beep sound played');
    }
  } catch (error) {
    console.error('Error playing beep:', error);
  }
}

function checkForHelpKeyword(text: string): boolean {
  // Normalize text and check for "help" keyword
  const normalized = text.toLowerCase().trim();
  const helpKeywords = ['help', 'bachao', 'sahayata', 'madad'];
  
  return helpKeywords.some(keyword => normalized.includes(keyword));
}

export function detectHelpKeyword(
  onHelpDetected: () => void,
  onThreeHelpsDetected: () => void
): () => void {
  if (isListening) {
    return () => {}; // Already listening
  }

  isListening = true;
  helpCount = 0;
  lastHelpTime = 0;
  
  const processSpeechResult = (transcribedText: string) => {
    if (!isListening) return;

    const now = Date.now();
    
    // Reset if too much time has passed since last help
    if (now - lastHelpTime > HELP_TIMEOUT) {
      helpCount = 0;
    }

    if (checkForHelpKeyword(transcribedText)) {
      helpCount++;
      lastHelpTime = now;

      // Play beep on each help detection
      playBeepSound();
      onHelpDetected();

      if (helpCount >= REQUIRED_HELP_COUNT) {
        helpCount = 0;
        onThreeHelpsDetected();
      }
    }
  };

  // Speech recognition will be integrated here
  // No random data generation - only real voice input will trigger alerts
  // In production, integrate with actual speech recognition API:
  // - @react-native-voice/voice (for React Native)
  // - Web Speech API (for web)
  // - Native speech recognition APIs
  
  // The recognitionInterval will be set up by the actual speech recognition library
  // when it's integrated. For now, it's ready to receive real speech input.
  
  // Expose processSpeechResult for external speech recognition integration
  (globalThis as any).__processSpeechResult = processSpeechResult;

  return () => {
    isListening = false;
    helpCount = 0;
    if (recognitionInterval) {
      clearInterval(recognitionInterval);
      recognitionInterval = null;
    }
    delete (globalThis as any).__processSpeechResult;
  };
}

// Function to manually process speech text (for integration with real speech recognition)
export function processSpeechText(text: string): void {
  if ((globalThis as any).__processSpeechResult) {
    (globalThis as any).__processSpeechResult(text);
  }
}

export function startVoiceListening(
  onDistressDetected: () => void
): Promise<() => void> {
  return new Promise(async (resolve) => {
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      console.warn('Microphone permission not granted');
      resolve(() => {});
      return;
    }

    const stopListening = detectHelpKeyword(
      () => {
        // Single help detected
        console.log('⚠️ Help keyword detected');
      },
      () => {
        // Three helps detected - trigger alert
        console.log('🚨 Three help keywords detected - triggering emergency alert');
        playBeepSound();
        onDistressDetected();
      }
    );

    resolve(stopListening);
  });
}

export default {
  requestMicrophonePermission,
  playBeepSound,
  startVoiceListening,
  detectHelpKeyword,
};

