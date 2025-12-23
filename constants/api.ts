// API Configuration
import { Platform } from 'react-native';

// Flask API Configuration
// IMPORTANT: For physical device testing, replace with your computer's IP address
// Find your IP: Windows (ipconfig) or Mac/Linux (ifconfig)
// Example: http://192.168.1.100:5000

// You can also set this manually for testing:
// export const API_BASE_URL = 'http://192.168.1.100:5000'; // Replace with your IP

export const API_BASE_URL = Platform.select({
  // For Android emulator, use your machine's IP address
  android: __DEV__ ? 'http://172.22.81.227:5000' : 'http://172.22.81.227:5000',
  // For iOS simulator, localhost works
  ios: __DEV__ ? 'http://127.0.0.1:5000' : 'http://127.0.0.1:5000',
  // For web
  web: __DEV__ ? 'http://127.0.0.1:5000' : 'http://127.0.0.1:5000',
  default: 'http://172.22.81.227:5000',
});

// Log the API URL being used
console.log('Platform:', Platform.OS);
console.log('API Base URL:', API_BASE_URL);

export const API_ENDPOINTS = {
  HEALTH: '/api/v1/health',
  DETECTION_STATUS: '/api/v1/detection/status',
  ALERTS: '/api/v1/alerts',
  CONFIG: '/api/v1/config',
  SOS: '/api/v1/sos',
  DEVICE_CONTACTS: '/api/v1/device/contacts',
  INCIDENTS: '/api/v1/incidents',
  HOTSPOTS: '/api/v1/hotspots',
  USER_PROFILE: '/api/v1/user/profile',
};

