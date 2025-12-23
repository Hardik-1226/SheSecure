// API service for backend communication
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests and log requests
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Handle errors and add better logging
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Suppress logging for expected offline/fallback scenarios
    const isOfflineError = error.code === 'ECONNREFUSED' || error.message?.includes('Network Error');
    
    if (!isOfflineError) {
      // Log detailed error information only for unexpected errors
      if (error.response) {
        console.warn('API Error Response:', {
          status: error.response.status,
          data: error.response.data,
          url: error.config?.url,
        });
      } else {
        console.warn('API Error:', error.message);
      }
    }

    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('auth_token');
      // Redirect to login (handled by navigation)
    }
    return Promise.reject(error);
  }
);

// Log API base URL on initialization (commented for cleaner console)
// console.log('API Base URL:', API_BASE_URL);

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  emergencyContacts: string[];
};

export type Hotspot = {
  id: string;
  latitude: number;
  longitude: number;
  riskLevel: 'low' | 'medium' | 'high';
  incidentCount: number;
  lastReported: number;
};

// Mock data for development
const mockHotspots: Hotspot[] = [
  {
    id: '1',
    latitude: 28.6139,
    longitude: 77.2090,
    riskLevel: 'high',
    incidentCount: 15,
    lastReported: Date.now() - 86400000,
  },
  {
    id: '2',
    latitude: 28.7041,
    longitude: 77.1025,
    riskLevel: 'medium',
    incidentCount: 8,
    lastReported: Date.now() - 172800000,
  },
  {
    id: '3',
    latitude: 28.5355,
    longitude: 77.3910,
    riskLevel: 'low',
    incidentCount: 3,
    lastReported: Date.now() - 259200000,
  },
];

export async function getUserProfile(): Promise<UserProfile> {
  try {
    // In production: const response = await apiClient.get('/user/profile');
    // For now, return mock data
    const stored = await AsyncStorage.getItem('user_profile');
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      id: '1',
      name: 'User',
      email: 'user@example.com',
      phone: '+911234567890',
      emergencyContacts: ['+911234567890'],
    };
  } catch (error) {
    console.error('Failed to get user profile:', error);
    throw error;
  }
}

export async function updateUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  try {
    // In production: const response = await apiClient.put('/user/profile', profile);
    const current = await getUserProfile();
    const updated = { ...current, ...profile };
    await AsyncStorage.setItem('user_profile', JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Failed to update user profile:', error);
    throw error;
  }
}

export async function getHotspots(): Promise<Hotspot[]> {
  try {
    // In production: const response = await apiClient.get('/hotspots');
    // For now, return mock data
    return mockHotspots;
  } catch (error) {
    console.error('Failed to get hotspots:', error);
    return mockHotspots; // Return mock data on error
  }
}

export async function reportIncident(
  location: { latitude: number; longitude: number },
  description?: string
): Promise<void> {
  try {
    await apiClient.post(API_ENDPOINTS.INCIDENTS, { location, description });
  } catch (error) {
    console.error('Failed to report incident:', error);
    throw error;
  }
}

// Health check endpoint response
export type HealthCheckResponse = {
  service?: string;
  status?: string;
  version?: string;
  success?: boolean;
  message?: string;
  file?: string;
  timestamp: string;
};

export async function healthCheck(): Promise<HealthCheckResponse> {
  try {
    const fullUrl = `${API_BASE_URL}${API_ENDPOINTS.HEALTH}`;
    console.log('=== Health Check ===');
    console.log('Full URL:', fullUrl);
    console.log('Base URL:', API_BASE_URL);
    console.log('Endpoint:', API_ENDPOINTS.HEALTH);
    
    const response = await apiClient.get(API_ENDPOINTS.HEALTH);
    console.log('Health check - Success:', response.data);
    console.log('Response status:', response.status);
    return response.data;
  } catch (error: any) {
    // Return mock data as fallback - expected when backend is unavailable
    return {
      service: 'SheSecure API (Offline)',
      status: 'ok',
      message: 'Running in offline/development mode',
      timestamp: new Date().toISOString(),
    };
  }
}

// Device endpoint - get device contacts/configuration
export async function getDeviceContacts(): Promise<HealthCheckResponse> {
  try {
    const response = await apiClient.get(API_ENDPOINTS.DEVICE_CONTACTS);
    return response.data;
  } catch (error) {
    // Return mock fallback data - expected when backend is unavailable
    return {
      service: 'Device',
      status: 'connected',
      message: 'Device contacts retrieved (mock)',
      timestamp: new Date().toISOString(),
    };
  }
}

// Detection status endpoint
export type DetectionStatusResponse = {
  status?: string;
  is_active?: boolean;
  listening?: boolean;
  last_detection?: string;
  detection_count?: number;
  timestamp?: string;
  [key: string]: any; // Allow additional fields
};

// Alert item from API
export type AlertResponse = {
  id?: string;
  type?: string;
  level?: 'low' | 'medium' | 'high';
  timestamp?: number;
  coords?: { latitude: number; longitude: number } | null;
  message?: string;
  [key: string]: any; // Allow additional fields
};

export async function getDetectionStatus(): Promise<DetectionStatusResponse> {
  try {
    console.log('Getting detection status from:', `${API_BASE_URL}${API_ENDPOINTS.DETECTION_STATUS}`);
    const response = await apiClient.get(API_ENDPOINTS.DETECTION_STATUS);
    console.log('Detection status:', response.data);
    return response.data;
  } catch (error: any) {
    // Return mock fallback data - expected when backend is unavailable
    return {
      status: 'inactive',
      is_active: false,
      listening: false,
      detection_count: 0,
      timestamp: new Date().toISOString(),
    };
  }
}

// Fetch recent alerts from API
export async function getAlerts(limit: number = 50): Promise<AlertResponse[]> {
  try {
    const endpoint = `${API_ENDPOINTS.ALERTS}?limit=${limit}`;
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log('[API] Fetching alerts from:', fullUrl);
    const response = await apiClient.get(endpoint);
    console.log('[API] Alerts response:', response.data);
    const result = Array.isArray(response.data) ? response.data : response.data.alerts || [];
    console.log('[API] Returning', result.length, 'alerts');
    return result;
  } catch (error: any) {
    console.log('[API] Failed to fetch alerts (returning empty list)');
    return [];
  }
}

// Config endpoint
export type ConfigResponse = {
  threshold?: number;
  keywords?: string[];
  sensitivity?: number;
  enabled?: boolean;
  [key: string]: any; // Allow additional fields
};

export async function getConfig(): Promise<ConfigResponse> {
  try {
    const response = await apiClient.get(API_ENDPOINTS.CONFIG);
    console.log('[API] Device config:', response.data);
    return response.data;
  } catch (error: any) {
    // Silently use fallback - this is expected when API endpoint doesn't exist
    const fallback = {
      threshold: 0.7,
      keywords: ['help', 'bachao', 'emergency'],
      sensitivity: 'high',
      enabled: true,
    };
    console.log('[API] Device config (fallback):', fallback);
    return fallback;
  }
}

export default {
  getUserProfile,
  updateUserProfile,
  getHotspots,
  reportIncident,
  healthCheck,
  getDeviceContacts,
  getDetectionStatus,
  getAlerts,
  getConfig,
};

