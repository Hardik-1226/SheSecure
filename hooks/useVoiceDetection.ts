// Hook for voice detection
import { useState, useEffect, useCallback } from 'react';
import * as voiceDetectionService from '@/services/voiceDetectionService';

export function useVoiceDetection() {
  const [isListening, setIsListening] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [helpCount, setHelpCount] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const requestPermission = useCallback(async () => {
    const granted = await voiceDetectionService.requestMicrophonePermission();
    setHasPermission(granted);
    return granted;
  }, []);

  const startListening = useCallback(
    (onDistressDetected: () => void) => {
      if (isListening) {
        return () => {};
      }

      setIsListening(true);
      let stopListening: (() => void) | null = null;
      let currentHelpCount = 0;

      voiceDetectionService
        .startVoiceListening(() => {
          currentHelpCount++;
          setHelpCount(currentHelpCount);
          
          if (currentHelpCount >= 3) {
            currentHelpCount = 0;
            setHelpCount(0);
            onDistressDetected();
          }
        })
        .then((stop) => {
          stopListening = stop;
        })
        .catch((err) => {
          setError(err);
          setIsListening(false);
        });

      return () => {
        if (stopListening) {
          stopListening();
        }
        setIsListening(false);
        setHelpCount(0);
      };
    },
    [isListening]
  );

  const stopListening = useCallback(() => {
    setIsListening(false);
    setHelpCount(0);
  }, []);

  useEffect(() => {
    // Request permission on mount
    requestPermission();
  }, [requestPermission]);

  return {
    isListening,
    hasPermission,
    helpCount,
    error,
    requestPermission,
    startListening,
    stopListening,
  };
}

