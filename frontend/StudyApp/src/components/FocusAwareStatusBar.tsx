import React from 'react';
import { StatusBar } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';

interface StatusBarProps {
  backgroundColor?: string;
  barStyle?: 'default' | 'light-content' | 'dark-content';
}

const FocusAwareStatusBar: React.FC<StatusBarProps> = ({ backgroundColor, barStyle }) => {
  const isFocused = useIsFocused();
  const { theme, isDarkMode } = useTheme();
  const colors = theme?.colors || { background: '#FFFFFF' };

  return isFocused ? (
    <StatusBar 
      backgroundColor={backgroundColor || colors.background} 
      barStyle={barStyle || (isDarkMode ? 'light-content' : 'dark-content')} 
      animated={true}
    />
  ) : null;
};

export default FocusAwareStatusBar;
