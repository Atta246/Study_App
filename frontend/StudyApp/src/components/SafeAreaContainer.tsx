import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';

interface SafeAreaContainerProps {
  children: React.ReactNode;
  edges?: Array<'top' | 'right' | 'bottom' | 'left'>;
}

const SafeAreaContainer: React.FC<SafeAreaContainerProps> = ({ 
  children, 
  edges = ['top', 'right', 'left', 'bottom']
}) => {
  const { colors } = useTheme();
  
  return (
    <SafeAreaView 
      style={{ flex: 1, backgroundColor: colors.background }} 
      edges={edges}
    >
      {children}
    </SafeAreaView>
  );
};

export default SafeAreaContainer;
