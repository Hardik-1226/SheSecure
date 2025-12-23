import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as deviceService from '@/services/deviceService';
import * as alertService from '@/services/alertService';
import * as locationService from '@/services/locationService';
import * as voiceDetectionService from '@/services/voiceDetectionService';
import * as audioService from '@/services/audioService';

type AlertItem = {
  id: string;
  type: string;
  level?: 'low' | 'medium' | 'high';
  timestamp: number;
  coords?: { latitude: number; longitude: number } | null;
};

type AppContextType = {
  deviceConnected: boolean;
  alerts: AlertItem[];
  triggerSOS: (message?: string) => Promise<void>;
  addAlert: (a: AlertItem) => void;
  contacts: string[];
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [contacts] = useState<string[]>(['+911234567890']);

  useEffect(() => {
    // Connect to device and subscribe to alerts
    let unsubscribe: (() => void) | null = null;
    
    const connectDevice = async () => {
      try {
        console.log('[AppContext] Connecting to device...');
        await deviceService.connect();
        setDeviceConnected(true);
        console.log('[AppContext] Device connected');
        
        // Subscribe to device alerts
        unsubscribe = deviceService.subscribe((alert) => {
          console.log('[AppContext] Received alert from device:', alert);
          const alertItem: AlertItem = {
            id: String(Date.now()) + Math.random(),
            type: alert.type ?? 'device',
            level: alert.level ?? 'medium',
            timestamp: Date.now(),
            coords: alert.coords ?? null,
          };
          setAlerts((prev) => {
            console.log('[AppContext] Adding alert, current count:', prev.length);
            return [alertItem, ...prev];
          });
        });
      } catch (error) {
        console.error('[AppContext] Device connection failed:', error);
        setDeviceConnected(false);
      }
    };
    
    connectDevice();
    
    // Start voice detection for distress keywords
    let stopVoiceListening: (() => void) | null = null;
    voiceDetectionService.startVoiceListening(async () => {
      // Three "help" keywords detected - trigger emergency alert
      const location = await locationService.getCurrentLocation();
      const alertItem: AlertItem = {
        id: String(Date.now()),
        type: 'voice_distress',
        level: 'high',
        timestamp: Date.now(),
        coords: location,
      };
      setAlerts((s) => [alertItem, ...s]);
      
      // Play beep sound
      audioService.playAlertBeep();
      
      // Send alert to emergency contacts
      const payload = {
        message: 'Emergency! Voice distress detected - "help" repeated three times',
        timestamp: Date.now(),
        location: location ?? { latitude: 0, longitude: 0 },
        contacts,
      };
      
      try {
        await alertService.sendSOS(payload);
        Alert.alert(
          'Emergency Alert Sent',
          'Voice distress detected! Emergency contacts have been notified with your location.',
          [{ text: 'OK' }]
        );
      } catch (e) {
        Alert.alert('Alert Failed', 'Could not send emergency alert.');
      }
    }).then((stop) => {
      stopVoiceListening = stop;
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      if (stopVoiceListening) {
        stopVoiceListening();
      }
      deviceService.disconnect();
    };
  }, [contacts]);

  const addAlert = (a: AlertItem) => setAlerts((s) => [a, ...s]);

  const triggerSOS = async (message?: string) => {
    try {
      console.log('[SOS] Starting emergency alert...');
      
      // Get current location (with timeout)
      const location = await Promise.race([
        locationService.getCurrentLocation(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000))
      ]);
      
      console.log('[SOS] Location:', location ? 'obtained' : 'unavailable');
      
      const payload = {
        message: message ?? 'SOS triggered from app',
        timestamp: Date.now(),
        location: location ?? { latitude: 0, longitude: 0 },
        contacts,
      };
      
      await alertService.sendSOS(payload);
      
      Alert.alert(
        '✅ SOS Sent', 
        'Emergency alert has been triggered and saved.',
        [{ text: 'OK' }]
      );
      console.log('[SOS] Successfully triggered');
    } catch (e: any) {
      console.error('[SOS] Failed:', e);
      Alert.alert(
        '❌ SOS Failed', 
        e.message || 'Could not send SOS. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <AppContext.Provider value={{ deviceConnected, alerts, triggerSOS, addAlert, contacts }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
};

export default AppContext;
