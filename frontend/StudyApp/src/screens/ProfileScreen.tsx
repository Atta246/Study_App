import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';

const ProfileScreen = () => {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const colors = theme?.colors || {
    primary: '#6200EE',
    background: '#F6F8FA',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    placeholder: '#9E9E9E', // Use as textLight
    error: '#B00020',
    border: '#E0E0E0',
    disabled: '#BDBDBD'
  };
  
  // Define a textLight color for cleaner code
  const textLightColor = colors.placeholder || '#9E9E9E';
  
  const { state, signOut } = useAuth();
  const user = state.user;
  const logout = signOut;
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  
  const handleSignOut = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatarContainer, { backgroundColor: colors.primary + '20' }]}>
            {user?.avatar ? (
              <Image 
                source={{ uri: user.avatar }} 
                style={styles.avatar} 
              />
            ) : (
              <Icon name="account" size={40} color={colors.primary} />
            )}
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.name || 'User'}
          </Text>
          <Text style={[styles.userEmail, { color: textLightColor }]}>
            {user?.email || 'user@example.com'}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Appearance
          </Text>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name={isDarkMode ? 'weather-night' : 'white-balance-sunny'} size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: textLightColor, true: colors.primary + '80' }}
              thumbColor={isDarkMode ? colors.primary : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Account
          </Text>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="account-edit" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Edit Profile
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="lock-reset" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Change Password
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="bell-outline" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Notifications
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Developer
          </Text>
          <TouchableOpacity 
            style={styles.settingRow}
            onPress={() => navigation.navigate('ServerSettings')}
          >
            <View style={styles.settingInfo}>
              <Icon name="server-network" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Server Settings
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Support
          </Text>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="help-circle-outline" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Help & FAQ
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="email-outline" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Contact Support
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Icon name="information-outline" size={24} color={colors.text} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                About App
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={textLightColor} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.signOutButton, { backgroundColor: colors.error }]}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
  },
  section: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E0E0E0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    marginLeft: 12,
  },
  signOutButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  signOutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;
