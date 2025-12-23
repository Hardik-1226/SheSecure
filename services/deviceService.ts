// Device service - connects to Flask API backend
import * as apiService from './apiService';

type DeviceAlert = {
  type: string;
  level?: 'low' | 'medium' | 'high';
  coords?: { latitude: number; longitude: number };
};

let _subscribers: Array<(a: DeviceAlert) => void> = [];
let _isConnected = false;
let _pollInterval: any = null;
let _lastAlertTimestamp: number = 0;

export async function connect(): Promise<void> {
  try {
    // Check API health before connecting
    const health = await apiService.healthCheck();
    console.log('Health check passed:', health);
    
    // Get detection status
    try {
      const detectionStatus = await apiService.getDetectionStatus();
      console.log('Detection status:', detectionStatus);
    } catch (error) {
      console.warn('Could not get detection status:', error);
    }
    
    // Get configuration
    try {
      const config = await apiService.getConfig();
      console.log('Device config:', config);
    } catch (error) {
      console.warn('Could not get config:', error);
    }
    
    // Get device contacts/configuration (if endpoint exists)
    try {
      const deviceConfig = await apiService.getDeviceContacts();
      console.log('Device contacts:', deviceConfig);
    } catch (error) {
      console.warn('Could not get device contacts:', error);
    }
    
    _isConnected = true;
    
    // Start polling for alerts from API
    _pollInterval = setInterval(pollAlerts, 2000); // Poll every 2 seconds
  } catch (error) {
    console.error('Device connection failed:', error);
    _isConnected = false;
    throw error;
  }
}

async function pollAlerts() {
  try {
    const alerts = await apiService.getAlerts(10);
    console.log('[POLL] Got alerts:', alerts?.length || 0, 'items');
    
    if (alerts && alerts.length > 0) {
      console.log('[POLL] Processing alerts, last timestamp:', _lastAlertTimestamp);
      console.log('[POLL] Subscriber count:', _subscribers.length);
      
      // If this is the first poll, just update timestamp without notifying
      if (_lastAlertTimestamp === 0 && alerts.length > 0) {
        // Set initial timestamp to latest alert
        const latestTimestamp = Math.max(...alerts.map(a => a.timestamp || 0));
        _lastAlertTimestamp = latestTimestamp;
        console.log('[POLL] Initial poll - set last timestamp to:', _lastAlertTimestamp);
        console.log('[POLL] Will notify on alerts newer than this timestamp');
        return;
      }
      
      // Process new alerts (only those after the last one we saw)
      for (const alert of alerts) {
        const alertTimestamp = alert.timestamp || Date.now();
        console.log('[POLL] Alert:', alert.id || 'no-id', 'timestamp:', alertTimestamp, 'vs last:', _lastAlertTimestamp, 'is new:', alertTimestamp > _lastAlertTimestamp);
        
        if (alertTimestamp > _lastAlertTimestamp) {
          _lastAlertTimestamp = alertTimestamp;
          const deviceAlert: DeviceAlert = {
            type: alert.type || 'device_alert',
            level: alert.level || 'medium',
            coords: alert.coords,
          };
          console.log('[POLL] ✅ NEW ALERT! Notifying', _subscribers.length, 'subscribers:', deviceAlert.type);
          // Notify all subscribers
          _subscribers.forEach(cb => {
            try {
              cb(deviceAlert);
            } catch (error) {
              console.error('[POLL] Subscriber error:', error);
            }
          });
        }
      }
    } else {
      console.log('[POLL] No alerts received from API');
    }
  } catch (error) {
    console.log('[POLL] Error polling alerts:', error);
  }
}

export function disconnect() {
  _isConnected = false;
  _subscribers = [];
  if (_pollInterval) {
    clearInterval(_pollInterval);
    _pollInterval = null;
  }
}

export function subscribe(cb: (a: DeviceAlert) => void) {
  // Add subscriber - alerts will be fetched from API
  _subscribers.push(cb);
  
  // Return unsubscribe function
  return () => {
    _subscribers = _subscribers.filter(sub => sub !== cb);
  };
}

// Function to manually trigger an alert from device (for testing or real device events)
export function triggerDeviceAlert(alert: DeviceAlert): void {
  // Only send alerts if device is connected
  if (_isConnected) {
    _subscribers.forEach(cb => cb(alert));
  }
}

export default { connect, disconnect, subscribe };
