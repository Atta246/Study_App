import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { getServerIP, saveServerIP } from '../config/apiConfig';

const ServerSettingsScreen: React.FC = () => {
  const [serverIP, setServerIP] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { theme } = useTheme();
  const colors = theme?.colors || {
    primary: '#6200EE',
    background: '#F6F8FA',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    error: '#B00020',
    border: '#E0E0E0'
  };

  // Load the current server IP on component mount
  useEffect(() => {
    const loadServerIP = async () => {
      setIsLoading(true);
      try {
        const ip = await getServerIP();
        setServerIP(ip);
      } catch (error) {
        console.error('Error loading server IP:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadServerIP();
  }, []);

  const handleSaveIP = async () => {
    if (!serverIP) {
      Alert.alert('Error', 'Please enter a valid IP address');
      return;
    }

    setIsSaving(true);
    try {
      await saveServerIP(serverIP);
      Alert.alert(
        'Success', 
        'Server IP updated successfully. Please restart the app for changes to take effect.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error saving server IP:', error);
      Alert.alert('Error', 'Failed to save server IP address');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    Alert.alert(
      'Reset to Default',
      'Are you sure you want to reset to the default server IP?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          onPress: async () => {
            setIsSaving(true);
            try {
              // Save as "localhost" which will be handled appropriately based on platform
              await saveServerIP('localhost');
              setServerIP('localhost');
              Alert.alert(
                'Success', 
                'Server IP reset to default. Please restart the app for changes to take effect.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              console.error('Error resetting server IP:', error);
              Alert.alert('Error', 'Failed to reset server IP address');
            } finally {
              setIsSaving(false);
            }
          }
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading server settings...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.title, { color: colors.text }]}>
            Server Settings
          </Text>
          
          <Text style={[styles.description, { color: colors.text }]}>
            Configure the server IP address for connecting to your backend server.
          </Text>
          
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: colors.text }]}>
              Server IP Address
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text
                }
              ]}
              placeholder="Enter server IP address"
              placeholderTextColor={colors.text + '50'}
              value={serverIP}
              onChangeText={setServerIP}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <Text style={[styles.helpText, { color: colors.text + '70' }]}>
              • For physical devices: Use your computer's IP address (e.g., 192.168.1.6){'\n'}
              • For emulators: Use 'localhost' (automatically handled){'\n'}
              • Make sure your computer and device are on the same network{'\n'}
              • Restart the app after changing the IP
            </Text>
            
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleSaveIP}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.buttonText}>Save IP Address</Text>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.resetButton, { borderColor: colors.error }]}
              onPress={handleResetToDefault}
              disabled={isSaving}
            >
              <Text style={[styles.resetButtonText, { color: colors.error }]}>
                Reset to Default
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    marginBottom: 24,
  },
  formContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    height: 55,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  helpText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  button: {
    height: 55,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    height: 55,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ServerSettingsScreen;
