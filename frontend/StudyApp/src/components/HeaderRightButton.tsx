import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../hooks/useTheme';

interface HeaderRightButtonProps {
  iconName: string;
  onPress: () => void;
}

const HeaderRightButton: React.FC<HeaderRightButtonProps> = ({ iconName, onPress }) => {
  const { theme } = useTheme();
  const colors = theme?.colors || { primary: '#6200EE' };

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Icon 
        name={iconName} 
        size={24} 
        color={colors.primary} 
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 16,
  },
});

export default HeaderRightButton;
