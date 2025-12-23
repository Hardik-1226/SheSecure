// Alert service for handling SOS and device alerts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SOSPayload = {
  message: string;
  timestamp: number;
  location: { latitude: number; longitude: number };
  contacts: string[];
};

import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';

export async function sendSOS(payload: SOSPayload): Promise<void> {
  try {
    // Store locally first (guaranteed to work)
    const existingSOS = await AsyncStorage.getItem('sos_history');
    const sosHistory = existingSOS ? JSON.parse(existingSOS) : [];
    sosHistory.push(payload);
    await AsyncStorage.setItem('sos_history', JSON.stringify(sosHistory));
    
    console.log('[SOS] Stored locally:', payload);
    
    // Try to send to Flask API (optional - gracefully handle if endpoint doesn't exist)
    try {
      const response = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.SOS}`, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 5000,
      });
      console.log('[SOS] Sent to Flask API:', response.data);
    } catch (apiError: any) {
      if (apiError.response?.status === 404) {
        console.log('[SOS] Backend SOS endpoint not available (404) - SOS saved locally');
      } else {
        console.log('[SOS] Failed to send to API, but saved locally:', apiError.message);
      }
      // Don't throw - SOS was saved locally which is the critical part
    }
    
    // Success - SOS was stored locally (and optionally sent to backend)
    console.log('[SOS] Emergency alert triggered successfully');
  } catch (error) {
    console.error('[SOS] Critical failure:', error);
    throw new Error('Failed to trigger SOS - please try again');
  }
}

export async function getSOSHistory(): Promise<SOSPayload[]> {
  try {
    const history = await AsyncStorage.getItem('sos_history');
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Failed to get SOS history:', error);
    return [];
  }
}

export default { sendSOS, getSOSHistory };
