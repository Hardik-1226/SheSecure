// Hook for device connection management
import { useState, useCallback, useRef } from 'react';
import * as deviceService from '@/services/deviceService';
import type { AlertItem } from '@/context/AppContext';

export function useDevice() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const connect = useCallback(async () => {
    if (isConnected || isConnecting) {
      return; // Already connected or connecting
    }

    setIsConnecting(true);
    try {
      await deviceService.connect();
      setIsConnected(true);
      
      // Subscribe to alerts from device
      // Note: deviceService.subscribe() no longer generates random alerts
      // It will only trigger when actual device events occur
      unsubscribeRef.current = deviceService.subscribe((alert) => {
        const alertItem: AlertItem = {
          id: String(Date.now()),
          type: alert.type ?? 'device',
          level: alert.level ?? 'medium',
          timestamp: Date.now(),
          coords: alert.coords ?? null,
        };
        setAlerts((prev) => [alertItem, ...prev]);
      });
    } catch (error) {
      console.error('Device connection failed:', error);
      setIsConnected(false);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }, [isConnected, isConnecting]);

  const disconnect = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    deviceService.disconnect();
    setIsConnected(false);
    setAlerts([]);
  }, []);

  return {
    isConnected,
    isConnecting,
    alerts,
    connect,
    disconnect,
  };
}

