import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface HeaderDividerProps {
  visible?: boolean;
}

const HeaderDivider: React.FC<HeaderDividerProps> = ({ visible = true }) => {
  const { theme } = useTheme();
  const colors = theme?.colors || { border: '#E0E0E0' };

  if (!visible) return null;

  return (
    <View 
      style={[
        styles.divider, 
        { 
          backgroundColor: colors.border,
        }
      ]} 
    />
  );
};

const styles = StyleSheet.create({
  divider: {
    height: 1,
    width: '100%',
    position: 'absolute',
    bottom: 0,
  },
});

export default HeaderDivider;
