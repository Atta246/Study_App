import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';

interface ThemedNavigationContainerProps {
  children: React.ReactNode;
}

const ThemedNavigationContainer: React.FC<ThemedNavigationContainerProps> = ({ children }) => {
  const { isDarkMode, theme } = useTheme();
  const colors = theme?.colors || { 
    primary: '#6200EE',
    background: '#F6F8FA',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    border: '#E0E0E0',
    notification: '#FF4081'
  };
  
  // Create a custom navigation theme based on our app theme
  const navigationTheme = {
    ...(isDarkMode ? DarkTheme : DefaultTheme),
    dark: isDarkMode,
    colors: {
      // First spread the default colors
      ...(isDarkMode ? DarkTheme.colors : DefaultTheme.colors),
      // Then override with our app colors
      primary: colors.primary,
      background: colors.background,
      card: colors.surface || (isDarkMode ? '#1E1E1E' : '#FFFFFF'),
      text: colors.text,
      border: colors.border,
      notification: colors.notification,
    },
  };
  
  return (
    <NavigationContainer theme={navigationTheme}>
      {children}
    </NavigationContainer>
  );
};

export default ThemedNavigationContainer;
