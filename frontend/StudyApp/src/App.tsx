import React, { useState, useEffect, useCallback } from 'react';
import { StatusBar, View, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './hooks/useTheme';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './contexts/ToastContext';
import AppNavigator from './navigation/AppNavigator';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Simple error boundary component
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

class ErrorFallback extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#FFF' }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#000' }}>
            Something went wrong
          </Text>
          <Text style={{ marginBottom: 20, color: '#000' }}>
            {this.state.error?.message || 'An unknown error occurred'}
          </Text>
          <Text style={{ color: '#000' }}>
            Please restart the app or contact support if the issue persists.
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

const AppContent = () => {
  const { theme } = useTheme();
  const colors = theme?.colors || { background: '#FFFFFF', text: '#000000' };
  
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar 
        barStyle={colors.text === '#FFFFFF' ? 'light-content' : 'dark-content'} 
        backgroundColor={colors.background}
      />
      <AppNavigator />
    </View>
  );
};

const ThemedSafeAreaProvider = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useTheme();
  const colors = theme?.colors || { background: '#FFFFFF' };
  
  return (
    <SafeAreaProvider style={{ backgroundColor: colors.background }}>
      {children}
    </SafeAreaProvider>
  );
};

const App = () => {
  const [appIsReady, setAppIsReady] = useState(false);
  
  // Prevent auto-hiding of splash screen
  useEffect(() => {
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        
        // Load fonts
        await Font.loadAsync({
          MaterialCommunityIcons: require('react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf')
        });
      } catch (e) {
        console.warn('Error loading resources:', e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <ErrorFallback>
      <ThemeProvider>
        <ThemedSafeAreaProvider>
          <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
            <AuthProvider>
              <ToastProvider>
                <AppContent />
              </ToastProvider>
            </AuthProvider>
          </View>
        </ThemedSafeAreaProvider>
      </ThemeProvider>
    </ErrorFallback>
  );
};

export default App;
