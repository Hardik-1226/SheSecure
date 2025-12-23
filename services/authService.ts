// Authentication service
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'https://api.shesecure.com'; // Replace with actual backend URL

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  phone: string;
};

export type AuthResponse = {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
};

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    // In production: const response = await axios.post(`${API_BASE_URL}/auth/login`, credentials);
    // For now, simulate login with mock data
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockResponse: AuthResponse = {
      token: 'mock_token_' + Date.now(),
      user: {
        id: '1',
        name: credentials.email.split('@')[0],
        email: credentials.email,
        phone: '+911234567890',
      },
    };
    
    await AsyncStorage.setItem('auth_token', mockResponse.token);
    await AsyncStorage.setItem('user_profile', JSON.stringify(mockResponse.user));
    
    return mockResponse;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  try {
    // In production: const response = await axios.post(`${API_BASE_URL}/auth/register`, data);
    // For now, simulate registration
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockResponse: AuthResponse = {
      token: 'mock_token_' + Date.now(),
      user: {
        id: String(Date.now()),
        name: data.name,
        email: data.email,
        phone: data.phone,
      },
    };
    
    await AsyncStorage.setItem('auth_token', mockResponse.token);
    await AsyncStorage.setItem('user_profile', JSON.stringify(mockResponse.user));
    
    return mockResponse;
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user_profile');
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    return !!token;
  } catch (error) {
    return false;
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem('auth_token');
  } catch (error) {
    return null;
  }
}

export default {
  login,
  register,
  logout,
  isAuthenticated,
  getAuthToken,
};

