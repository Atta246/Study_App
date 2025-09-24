import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { User } from '../types';
import { getApiUrl as getConfiguredApiUrl } from '../config/apiConfig';

// Log for debugging
console.log('Platform:', Platform.OS);
console.log('Environment:', __DEV__ ? 'Development' : 'Production');

// We'll initialize axios with a default URL, then update it after getting the configured URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // This will be replaced
  headers: {
    'Content-Type': 'application/json',
  },
  // Add timeout to prevent hanging requests
  timeout: 10000,
});

// Initialize the API URL asynchronously
(async () => {
  try {
    const apiUrl = await getConfiguredApiUrl();
    api.defaults.baseURL = apiUrl;
    console.log('API URL initialized:', apiUrl);
  } catch (error) {
    console.error('Failed to initialize API URL:', error);
  }
})();

// Add request/response logging in development
if (__DEV__) {
  api.interceptors.request.use(request => {
    console.log('🚀 API Request:', request.method?.toUpperCase(), request.url);
    if (request.data) {
      console.log('📦 Request data:', request.data);
    }
    return request;
  });
  
  api.interceptors.response.use(
    response => {
      console.log('✅ API Response:', response.status, response.config.method?.toUpperCase(), response.config.url);
      return response;
    },
    error => {
      console.log('❌ API Error:', error.message);
      if (error.response) {
        console.log('📡 Status:', error.response.status);
        console.log('📄 Data:', error.response.data);
      } else if (error.request) {
        console.log('📡 No response received');
        console.log('📄 Request:', error.request);
      }
      return Promise.reject(error);
    }
  );
}

// Interceptor to add auth token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

interface LoginResponse {
  token: string;
  user: User;
}

interface RegisterResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      console.log('Attempting login with:', { email });
      const response = await api.post<LoginResponse>('/auth/login', {
        email,
        password,
      });
      console.log('Login successful');
      return response.data;
    } catch (error: any) {
      console.error('Login error:', error.message);
      if (error.response) {
        console.error('Server response:', error.response.status, error.response.data);
        throw new Error(error.response.data.message || 'Login failed. Please check your credentials.');
      } else if (error.request) {
        console.error('No response received. Network error or server is down.');
        throw new Error('Cannot connect to server. Please check your internet connection and try again.');
      } else {
        throw error;
      }
    }
  },

  register: async (email: string, password: string, name?: string): Promise<RegisterResponse> => {
    try {
      console.log('Sending registration request:', { email, name });
      const response = await api.post<RegisterResponse>('/auth/signup', {
        email,
        password,
        name,
      });
      console.log('Registration successful');
      return response.data;
    } catch (error: any) {
      console.error('Registration error:', error.message);
      if (error.response) {
        console.error('Server response:', error.response.status, error.response.data);
        throw new Error(error.response.data.message || 'Registration failed. Please try again.');
      } else if (error.request) {
        console.error('No response received. Network error or server is down.');
        throw new Error('Cannot connect to server. Please check your internet connection and try again.');
      } else {
        throw error;
      }
    }
  },

  googleLogin: async (): Promise<LoginResponse> => {
    // This would typically involve a more complex flow with the Google Auth API
    // For now, we'll just mock it
    try {
      const response = await api.post<LoginResponse>('/auth/google');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
  },

  checkAuth: async (): Promise<boolean> => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) return false;
      
      await api.get('/auth/me');
      return true;
    } catch (error) {
      return false;
    }
  },
};

export default api;
