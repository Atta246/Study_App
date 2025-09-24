import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface HeaderTitleProps {
  title: string;
}

const HeaderTitle: React.FC<HeaderTitleProps> = ({ title }) => {
  const { theme } = useTheme();
  const colors = theme?.colors || { text: '#1A1A1A' };

  return (
    <View style={styles.container}>
      <Text 
        style={[
          styles.title, 
          { 
            color: colors.text,
          }
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {title}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    maxWidth: 250,
  },
});

export default HeaderTitle;
