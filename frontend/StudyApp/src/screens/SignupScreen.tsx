import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import PlaceholderImage from '../components/PlaceholderImage';

type SignupScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Signup'>;
};

const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');
  
  const { theme } = useTheme();
  const colors = theme?.colors || {
    primary: '#6200EE',
    background: '#F6F8FA',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    placeholder: '#9E9E9E',
    error: '#B00020',
    border: '#E0E0E0'
  };
  
  const { state, signUp } = useAuth();
  const signup = signUp;

  // Validate password against backend requirements
  const validatePassword = (pass: string) => {
    if (pass.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    
    const hasUppercase = /[A-Z]/.test(pass);
    const hasLowercase = /[a-z]/.test(pass);
    const hasNumber = /\d/.test(pass);
    
    if (!hasUppercase || !hasLowercase || !hasNumber) {
      setPasswordError('Password must contain at least one uppercase letter, one lowercase letter, and one number');
      return false;
    }
    
    setPasswordError('');
    return true;
  };

  const handleSignup = async () => {
    // Clear any previous errors
    setGeneralError('');
    
    if (!name || !email || !password || !confirmPassword) {
      setGeneralError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setGeneralError('Passwords do not match');
      return;
    }
    
    if (!validatePassword(password)) {
      setGeneralError(passwordError);
      return;
    }

    setIsLoading(true);
    try {
      console.log('Attempting signup with:', { email, name });
      await signup(email, password, name);
      console.log('Signup successful');
    } catch (error: any) {
      console.error('Signup error:', error);
      
      // Create a detailed error log for debugging
      let errorDetails = '';
      if (error.response) {
        errorDetails = `Status: ${error.response.status}, Data: ${JSON.stringify(error.response.data)}`;
        console.error('Server response error:', errorDetails);
        setGeneralError(error.response.data?.message || error.response.data?.error || 'Could not create account');
      } else if (error.request) {
        errorDetails = 'No response received from server';
        console.error('Network error - no response:', error.request);
        setGeneralError('Cannot connect to the server. Please check your internet connection and make sure the backend server is running.');
      } else {
        errorDetails = error.message || 'Unknown error';
        console.error('Request setup error:', errorDetails);
        setGeneralError(error.message || 'An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    try {
      // This feature isn't implemented in our auth service yet
      Alert.alert('Google Signup Failed', 'Google sign-up is not implemented yet.');
    } catch (error) {
      Alert.alert('Google Signup Failed', 'Could not sign up with Google');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <PlaceholderImage 
            type="logo"
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        
        <Text style={[styles.title, { color: colors.text }]}>
          Create Account
        </Text>
        
        <View style={styles.formContainer}>
          {generalError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{generalError}</Text>
            </View>
          ) : null}
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border 
              }
            ]}
            placeholder="Full Name"
            placeholderTextColor={colors.placeholder}
            value={name}
            onChangeText={setName}
          />
          
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border 
              }
            ]}
            placeholder="Email"
            placeholderTextColor={colors.placeholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: passwordError && password ? colors.error : colors.border 
              }
            ]}
            placeholder="Password"
            placeholderTextColor={colors.placeholder}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (text) validatePassword(text);
            }}
            secureTextEntry
          />
          
          {passwordError && password ? (
            <Text style={[styles.errorText, { color: colors.error }]}>
              {passwordError}
            </Text>
          ) : (
            <Text style={[styles.helperText, { color: colors.placeholder }]}>
              Password must be at least 6 characters with uppercase, lowercase, and a number
            </Text>
          )}
          
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border 
              }
            ]}
            placeholder="Confirm Password"
            placeholderTextColor={colors.placeholder}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign Up</Text>
            )}
          </TouchableOpacity>
          
          <View style={styles.separator}>
            <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.separatorText, { color: colors.text }]}>OR</Text>
            <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
          </View>
          
          <TouchableOpacity
            style={[styles.googleButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleGoogleSignup}
            disabled={isLoading}
          >
            <PlaceholderImage 
              type="google"
              style={styles.googleIcon}
            />
            <Text style={[styles.googleButtonText, { color: colors.text }]}>
              Sign up with Google
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.text }]}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>
              Login
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  logoContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  logo: {
    width: 100,
    height: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  input: {
    height: 55,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  button: {
    height: 55,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  separatorLine: {
    flex: 1,
    height: 1,
  },
  separatorText: {
    marginHorizontal: 10,
    fontSize: 14,
  },
  googleButton: {
    height: 55,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: 20,
    paddingTop: 16,
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginBottom: 12,
    marginLeft: 4,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  helperText: {
    fontSize: 12,
    marginTop: -12,
    marginBottom: 12,
    marginLeft: 4,
  },
});

export default SignupScreen;
