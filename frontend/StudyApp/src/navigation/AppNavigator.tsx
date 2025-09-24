import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { RootStackParamList } from '../types';
import ThemedNavigationContainer from '../components/ThemedNavigationContainer';

// Import screens
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import LoadingScreen from '../screens/LoadingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const { state } = useAuth();
  const isLoading = state.isLoading;
  const isAuthenticated = !!state.userToken;
  const { theme } = useTheme();
  const colors = theme?.colors || { background: '#FFFFFF' };
  
  return (
    <ThemedNavigationContainer>
      <Stack.Navigator 
        screenOptions={{ 
          headerShown: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        {isLoading ? (
          <Stack.Screen name="Loading" component={LoadingScreen} />
        ) : !isAuthenticated ? (
          <Stack.Screen
            name="Auth"
            component={AuthNavigator}
            options={{
              animationTypeForReplace: true ? 'pop' : 'push',
            }}
          />
        ) : (
          <Stack.Screen name="MainApp" component={MainNavigator} />
        )}
      </Stack.Navigator>
    </ThemedNavigationContainer>
  );
};

export default AppNavigator;
