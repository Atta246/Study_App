import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default IP address for your local development server
const DEFAULT_IP = '192.168.1.20'; // Your computer's WiFi IP address
const IP_STORAGE_KEY = 'app_server_ip';

// Helper to get the server IP - will check storage first, then use default
export const getServerIP = async (): Promise<string> => {
  try {
    const storedIP = await AsyncStorage.getItem(IP_STORAGE_KEY);
    return storedIP || DEFAULT_IP;
  } catch (error) {
    console.error('Error getting server IP from storage:', error);
    return DEFAULT_IP;
  }
};

// Helper to save a new server IP
export const saveServerIP = async (ip: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(IP_STORAGE_KEY, ip);
    console.log('Server IP saved:', ip);
  } catch (error) {
    console.error('Error saving server IP to storage:', error);
  }
};

// Function to get the API URL based on the environment and platform
export const getApiUrl = async (): Promise<string> => {
  // For development environment
  if (__DEV__) {
    const serverIP = await getServerIP();
    
    // For Android emulator, 10.0.2.2 points to host machine's localhost
    if (Platform.OS === 'android' && serverIP === 'localhost') {
      return 'http://10.0.2.2:5000/api';
    }
    
    // Use the configured IP address
    return `http://${serverIP}:5000/api`;
  }
  
  // For production
  return 'https://your-production-api.com/api';
};

// Get the base URL for file uploads and downloads
export const getFileBaseUrl = async (): Promise<string> => {
  if (__DEV__) {
    const serverIP = await getServerIP();
    
    // For Android emulator, 10.0.2.2 points to host machine's localhost
    if (Platform.OS === 'android' && serverIP === 'localhost') {
      return 'http://10.0.2.2:5000';
    }
    
    // Use the configured IP address
    return `http://${serverIP}:5000`;
  }
  
  // For production
  return 'https://your-production-api.com';
};
