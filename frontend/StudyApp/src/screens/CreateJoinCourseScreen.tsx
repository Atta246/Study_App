import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../contexts/ToastContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { courseService } from '../services/courseService';

type CreateJoinCourseScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'CreateJoinCourse'>;
};

const CreateJoinCourseScreen: React.FC<CreateJoinCourseScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  const [courseName, setCourseName] = useState('');
  const [semester, setSemester] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { theme } = useTheme();
  const { showToast } = useToast();

  const handleCreateCourse = async () => {
    if (!courseName.trim() || !semester.trim()) {
      Alert.alert('Error', 'Please enter both course name and semester');
      return;
    }

    setIsLoading(true);
    try {
      const newCourse = await courseService.createCourse(courseName, semester);
      // Reset form fields
      setCourseName('');
      setSemester('');
      // Show success toast
      showToast(`Course "${newCourse.name}" created successfully!`, 'success');
      // Navigate to the course hub with flag indicating it's a new course
      navigation.navigate('CourseHub', { course: { ...newCourse, isNewlyCreated: true } });
    } catch (error: any) {
      console.error('Create course error:', error);
      let errorMessage = 'Failed to create course';
      
      if (error.response && error.response.data) {
        if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.details && error.response.data.details.length > 0) {
          errorMessage = error.response.data.details[0].msg;
        }
      }
      
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinCourse = async () => {
    if (!inviteCode.trim()) {
      Alert.alert('Error', 'Please enter an invite code');
      return;
    }

    setIsLoading(true);
    try {
      const joinedCourse = await courseService.joinCourse(inviteCode);
      // Reset the invite code field
      setInviteCode('');
      // Show success toast
      showToast(`Joined course "${joinedCourse.name}" successfully!`, 'success');
      // Navigate to the course hub
      navigation.navigate('CourseHub', { course: joinedCourse });
    } catch (error: any) {
      console.error('Join course error:', error);
      let errorMessage = 'Invalid invite code or you are already enrolled in this course';
      
      if (error.response && error.response.data) {
        if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.data.details && error.response.data.details.length > 0) {
          errorMessage = error.response.data.details[0].msg;
        }
      }
      
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {activeTab === 'create' ? 'Create Course' : 'Join Course'}
        </Text>
        <View style={styles.placeholderButton} />
      </View>

      <View style={[styles.tabContainer, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'create' && [styles.activeTab, { backgroundColor: theme.colors.primary + '20' }]
          ]}
          onPress={() => setActiveTab('create')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'create' ? theme.colors.primary : theme.colors.text }
            ]}
          >
            Create
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'join' && [styles.activeTab, { backgroundColor: theme.colors.primary + '20' }]
          ]}
          onPress={() => setActiveTab('join')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'join' ? theme.colors.primary : theme.colors.text }
            ]}
          >
            Join
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'create' ? (
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Course Name</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border
                }
              ]}
              placeholder="Enter course name"
              placeholderTextColor={theme.colors.placeholder}
              value={courseName}
              onChangeText={setCourseName}
            />
            
            <Text style={[styles.label, { color: theme.colors.text }]}>Semester</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border
                }
              ]}
              placeholder="e.g., Fall 2025"
              placeholderTextColor={theme.colors.placeholder}
              value={semester}
              onChangeText={setSemester}
            />
            
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.colors.primary }]}
              onPress={handleCreateCourse}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Create Course</Text>
              )}
            </TouchableOpacity>
            
            <View style={styles.instructionContainer}>
              <Text style={[styles.instructionTitle, { color: theme.colors.text }]}>
                What happens next?
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.text }]}>
                After creating a course, you'll receive an invite code that you can share with classmates so they can join.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Invite Code</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border
                }
              ]}
              placeholder="Enter invite code"
              placeholderTextColor={theme.colors.placeholder}
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="none"
            />
            
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.colors.primary }]}
              onPress={handleJoinCourse}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Join Course</Text>
              )}
            </TouchableOpacity>
            
            <View style={styles.instructionContainer}>
              <Text style={[styles.instructionTitle, { color: theme.colors.text }]}>
                Where to get an invite code?
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.text }]}>
                Ask your course creator or instructor for the unique invite code for your class.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholderButton: {
    width: 40,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    borderRadius: 8,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  formContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  button: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionContainer: {
    marginTop: 32,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default CreateJoinCourseScreen;
