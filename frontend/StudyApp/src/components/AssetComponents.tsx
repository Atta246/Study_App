import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { Asset } from 'expo-asset';

// This is a placeholder function to handle asset loading
// In a real app, we would use actual image files
export const loadAssets = async () => {
  // No real assets to load in this basic setup
  return true;
};

// Create a simple logo component for use in the app
export const Logo = ({ size = 100, style }: { size?: number; style?: ViewStyle }) => {
  return (
    <View style={[styles.logoContainer, { width: size, height: size, borderRadius: size/2 }, style]}>
      <Text style={styles.logoText}>StudyApp</Text>
    </View>
  );
};

// Create a simple Google icon component
export const GoogleIcon = ({ size = 24, style }: { size?: number; style?: ViewStyle }) => {
  return (
    <View style={[styles.googleIconContainer, { width: size, height: size, borderRadius: size/2 }, style]}>
      <Text style={styles.googleText}>G</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6200EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  googleIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
