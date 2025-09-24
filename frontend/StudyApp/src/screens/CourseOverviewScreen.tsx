import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { CourseTabParamList, Course, Deadline } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { courseService } from '../services/courseService';

type CourseOverviewScreenProps = {
  navigation: NativeStackNavigationProp<CourseTabParamList, 'Overview'>;
  route: RouteProp<CourseTabParamList, 'Overview'>;
};

const DeadlineItem = ({ deadline, theme }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDeadlineIcon = (type) => {
    switch (type) {
      case 'assignment':
        return 'file-document-outline';
      case 'quiz':
        return 'clipboard-list-outline';
      case 'exam':
        return 'file-certificate-outline';
      default:
        return 'calendar-clock';
    }
  };

  return (
    <View style={[styles.deadlineItem, { backgroundColor: theme.colors.card }]}>
      <View style={[styles.deadlineIconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
        <Icon name={getDeadlineIcon(deadline.type)} size={20} color={theme.colors.primary} />
      </View>
      <View style={styles.deadlineInfo}>
        <Text style={[styles.deadlineTitle, { color: theme.colors.text }]}>
          {deadline.title}
        </Text>
        <Text style={[styles.deadlineType, { color: theme.colors.placeholder }]}>
          {deadline.type.charAt(0).toUpperCase() + deadline.type.slice(1)}
        </Text>
      </View>
      <Text style={[styles.deadlineDate, { color: theme.colors.text }]}>
        {formatDate(deadline.dueDate)}
      </Text>
    </View>
  );
};

const CourseOverviewScreen: React.FC<CourseOverviewScreenProps> = ({ route, navigation }) => {
  const { course } = route.params;
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Deadline[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [courseName, setCourseName] = useState(course.name);
  const [courseSemester, setCourseSemester] = useState(course.semester);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { theme } = useTheme();
  const { user } = useAuth();
  
  // Check if current user is the course creator
  const isCreator = user?.id === course.createdBy;

  useEffect(() => {
    const loadDeadlines = async () => {
      try {
        const deadlines = await courseService.getDeadlinesByCourse(course.id);
        
        // Filter for upcoming deadlines and sort by date
        const now = new Date();
        const upcoming = deadlines
          .filter(deadline => new Date(deadline.dueDate) >= now)
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
          .slice(0, 3); // Get only the next 3 deadlines
        
        setUpcomingDeadlines(upcoming);
      } catch (error) {
        console.error('Error loading deadlines:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDeadlines();
  }, [course.id]);

  const handleAddNote = () => {
    navigation.navigate('Notes', { course });
  };

  const handleEditCourse = async () => {
    if (!courseName.trim() || !courseSemester.trim()) {
      Alert.alert('Error', 'Course name and semester are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedCourse = await courseService.updateCourse(course.id, {
        name: courseName,
        semester: courseSemester
      });
      
      // Update the course in the navigation params
      navigation.setParams({ 
        course: { 
          ...course, 
          name: updatedCourse.name, 
          semester: updatedCourse.semester 
        } 
      });
      
      setIsEditModalVisible(false);
      Alert.alert('Success', 'Course updated successfully');
    } catch (error: any) {
      console.error('Error updating course:', error);
      Alert.alert(
        'Error', 
        error.response?.data?.error || 'Failed to update course. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = () => {
    Alert.alert(
      'Delete Course',
      'Are you sure you want to delete this course? This will permanently delete all course data including deadlines and notes. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await courseService.deleteCourse(course.id);
              Alert.alert('Success', 'Course deleted successfully');
              // Navigate back to main dashboard screen
              navigation.getParent()?.navigate('MainTabs');
            } catch (error: any) {
              console.error('Error deleting course:', error);
              setIsLoading(false);
              Alert.alert(
                'Error', 
                error.response?.data?.error || 'Failed to delete course. Please try again.'
              );
            }
          }
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.courseHeader, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.courseName, { color: theme.colors.text }]}>
          {course.name}
        </Text>
        <Text style={[styles.semester, { color: theme.colors.placeholder }]}>
          {course.semester}
        </Text>
        
        <View style={styles.courseInfo}>
          <View style={styles.infoItem}>
            <Icon name="key" size={16} color={theme.colors.text} />
            <Text style={[styles.infoText, { color: theme.colors.text }]}>
              Invite: {course.inviteCode}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Upcoming Deadlines
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Deadlines', { course })}
          >
            <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
              See All
            </Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} style={styles.loader} />
        ) : upcomingDeadlines.length > 0 ? (
          <FlatList
            data={upcomingDeadlines}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <DeadlineItem deadline={item} theme={theme} />}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyStateText, { color: theme.colors.placeholder }]}>
              No upcoming deadlines
            </Text>
          </View>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.addNoteButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleAddNote}
        >
          <Icon name="note-plus-outline" size={20} color="white" />
          <Text style={styles.addNoteButtonText}>Upload Notes</Text>
        </TouchableOpacity>
        
        {isCreator && !course.isNewlyCreated && (
          <View style={styles.creatorActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.card }]}
              onPress={() => {
                setCourseName(course.name);
                setCourseSemester(course.semester);
                setIsEditModalVisible(true);
              }}
            >
              <Icon name="pencil" size={20} color={theme.colors.primary} />
              <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>Edit</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.error + '20' }]}
              onPress={handleDeleteCourse}
            >
              <Icon name="delete" size={20} color={theme.colors.error} />
              <Text style={[styles.actionButtonText, { color: theme.colors.error }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      {/* Edit Course Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Edit Course</Text>
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Course Name</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: theme.colors.card,
                color: theme.colors.text,
                borderColor: theme.colors.border
              }]}
              placeholder="Enter course name"
              placeholderTextColor={theme.colors.placeholder}
              value={courseName}
              onChangeText={setCourseName}
            />
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Semester</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: theme.colors.card,
                color: theme.colors.text,
                borderColor: theme.colors.border
              }]}
              placeholder="Enter semester (e.g., Fall 2025)"
              placeholderTextColor={theme.colors.placeholder}
              value={courseSemester}
              onChangeText={setCourseSemester}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, { backgroundColor: theme.colors.card }]}
                onPress={() => setIsEditModalVisible(false)}
                disabled={isSubmitting}
              >
                <Text style={[styles.modalButtonText, { color: theme.colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, { 
                  backgroundColor: theme.colors.primary,
                  opacity: isSubmitting ? 0.7 : 1
                }]}
                onPress={handleEditCourse}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: 'white' }]}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  courseHeader: {
    padding: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    marginBottom: 16,
  },
  courseName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  semester: {
    fontSize: 16,
    marginBottom: 16,
  },
  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 6,
  },
  section: {
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loader: {
    marginTop: 20,
  },
  deadlineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  deadlineIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deadlineInfo: {
    flex: 1,
  },
  deadlineTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  deadlineType: {
    fontSize: 14,
  },
  deadlineDate: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyStateText: {
    fontSize: 16,
  },
  buttonContainer: {
    padding: 16,
    marginTop: 'auto',
  },
  addNoteButton: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addNoteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // New styles for course management
  creatorActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    flex: 1,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CourseOverviewScreen;
