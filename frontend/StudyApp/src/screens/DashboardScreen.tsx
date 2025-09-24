import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, Course, Deadline } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { courseService } from '../services/courseService';

type DashboardScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'Dashboard'>;
};

type CourseCardProps = {
  course: Course;
  onPress: () => void;
  onLongPress: () => void;
  colors: any;
  isCreator: boolean;
};

const CourseCard: React.FC<CourseCardProps> = ({ course, onPress, onLongPress, colors, isCreator }) => (
  <TouchableOpacity
    style={[styles.courseCard, { 
      backgroundColor: colors.card,
      // Add a subtle border if the course is editable
      borderWidth: isCreator ? 2 : 0,
      borderColor: isCreator ? colors.primary + '40' : 'transparent'
    }]}
    onPress={onPress}
    onLongPress={onLongPress}
    delayLongPress={500} // Half a second for long press
  >
    <View style={styles.courseCardContent}>
      <View style={styles.courseInfo}>
        <Text style={[styles.courseName, { color: colors.text }]}>
          {course.name}
        </Text>
        <Text style={[styles.courseSemester, { color: colors.placeholder }]}>
          {course.semester}
        </Text>
        {isCreator && (
          <View style={styles.creatorTag}>
            <Text style={[styles.creatorTagText, { color: colors.primary }]}>
              Creator (Long press to edit)
            </Text>
          </View>
        )}
      </View>
      <View style={[styles.courseIconContainer, { 
        backgroundColor: isCreator ? colors.primary + '40' : colors.primary + '20'
      }]}>
        <Icon 
          name={isCreator ? "book-edit" : "book-open-variant"} 
          size={24} 
          color={colors.primary} 
        />
      </View>
    </View>
  </TouchableOpacity>
);

type NextDeadlineCardProps = {
  deadline: Deadline | null;
  colors: any;
};

const NextDeadlineCard: React.FC<NextDeadlineCardProps> = ({ deadline, colors }) => {
  if (!deadline) return null;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDeadlineIcon = (type: string) => {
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
    <View style={[styles.deadlineCard, { backgroundColor: colors.card }]}>
      <View style={styles.deadlineHeader}>
        <Text style={[styles.deadlineTitle, { color: colors.text }]}>Next Deadline</Text>
      </View>
      <View style={styles.deadlineContent}>
        <View style={[styles.deadlineIconContainer, { backgroundColor: colors.warning + '20' }]}>
          <Icon name={getDeadlineIcon(deadline.type)} size={24} color={colors.warning} />
        </View>
        <View style={styles.deadlineInfo}>
          <Text style={[styles.deadlineName, { color: colors.text }]}>
            {deadline.title}
          </Text>
          <Text style={[styles.deadlineDate, { color: colors.placeholder }]}>
            Due: {formatDate(deadline.dueDate)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [nextDeadline, setNextDeadline] = useState<Deadline | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isActionModalVisible, setIsActionModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [courseName, setCourseName] = useState('');
  const [courseSemester, setCourseSemester] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { theme } = useTheme();
  const colors = theme?.colors || {
    primary: '#6200EE',
    background: '#F6F8FA',
    card: '#FFFFFF',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    error: '#B00020',
    placeholder: '#9E9E9E',
    border: '#E0E0E0',
    warning: '#FB8C00'
  };
  
  const { state } = useAuth();
  const authLoading = state.isLoading;
  const isAuthenticated = !!state.userToken;
  const user = state.user;

  const loadData = async () => {
    try {
      const coursesData = await courseService.getAllCourses();
      setCourses(coursesData);

      // Find the next upcoming deadline across all courses
      let closestDeadline: Deadline | null = null;
      
      if (coursesData && coursesData.length > 0) {
        for (const course of coursesData) {
          try {
            const deadlines = await courseService.getDeadlinesByCourse(course.id);
            
            if (deadlines && Array.isArray(deadlines)) {
              deadlines.forEach(deadline => {
                const deadlineDate = new Date(deadline.dueDate);
                
                if (deadlineDate >= new Date()) {
                  if (!closestDeadline || deadlineDate < new Date(closestDeadline.dueDate)) {
                    closestDeadline = deadline;
                  }
                }
              });
            }
          } catch (deadlineError) {
            console.error(`Error getting deadlines for course ${course.id}:`, deadlineError);
            // Continue with other courses even if one fails
          }
        }
      }
      
      setNextDeadline(closestDeadline);
    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
      const errorMessage = error.response?.data?.error || error.message || String(error);
      console.error(`Dashboard loading error details: ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Log auth state whenever it changes
    console.log('Auth state changed:', {
      isLoading: authLoading,
      hasToken: isAuthenticated,
      user: user ? {
        id: user.id,
        email: user.email,
        name: user.name
      } : null
    });
  }, [authLoading, isAuthenticated, user]);

  useEffect(() => {
    loadData();
    
    // Log the current user ID for reference
    console.log('Current user:', {
      userId: user?.id,
      userEmail: user?.email
    });
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      // Log detailed information about the selected course and creator check
      const isCreatorCamelCase = user?.id === selectedCourse.createdBy;
      const isCreatorSnakeCase = user?.id === selectedCourse.created_by;
      
      console.log('Selected course details:', {
        courseId: selectedCourse.id,
        courseName: selectedCourse.name,
        createdBy: selectedCourse.createdBy,
        created_by: selectedCourse.created_by,
        currentUserId: user?.id,
        isCreatorCamelCase,
        isCreatorSnakeCase,
        isCreatorEither: isCreatorCamelCase || isCreatorSnakeCase
      });
    }
  }, [selectedCourse, user?.id]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToCourse = (course: Course) => {
    navigation.navigate('CourseHub', { course });
  };

  const navigateToCreateCourse = () => {
    navigation.navigate('CreateJoinCourse');
  };

  const handleLongPress = (course: Course) => {
    // Don't override the isUserCreator property anymore
    // Use the value determined by the courseService
    
    // Detailed logging for debugging
    console.log('Long press on course:', {
      courseId: course.id,
      courseName: course.name,
      isUserCreator: course.isUserCreator,
      role: course.role
    });
    
    // Use the course as is without modifications
    setSelectedCourse(course);
    setIsActionModalVisible(true);
    
    // Alert to confirm the modal is about to show
    console.log('Action modal about to show for course:', course.name);
  };

  const handleEditCourse = () => {
    if (!selectedCourse) return;
    
    setCourseName(selectedCourse.name);
    setCourseSemester(selectedCourse.semester);
    setIsActionModalVisible(false);
    setIsEditModalVisible(true);
  };

  const handleSaveCourse = async () => {
    if (!selectedCourse || !courseName.trim() || !courseSemester.trim()) {
      Alert.alert('Error', 'Course name and semester are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedCourse = await courseService.updateCourse(selectedCourse.id, {
        name: courseName,
        semester: courseSemester
      });
      
      // Update the course in the local state
      setCourses(prevCourses => 
        prevCourses.map(c => 
          c.id === selectedCourse.id 
            ? { ...c, name: updatedCourse.name, semester: updatedCourse.semester } 
            : c
        )
      );
      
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
    if (!selectedCourse) return;
    
    Alert.alert(
      'Delete Course',
      'Are you sure you want to delete this course? This will permanently delete all course data including deadlines and notes. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsActionModalVisible(false);
            setIsLoading(true);
            try {
              await courseService.deleteCourse(selectedCourse.id);
              
              // Remove the course from the local state
              setCourses(prevCourses => 
                prevCourses.filter(c => c.id !== selectedCourse.id)
              );
              
              setIsLoading(false);
              Alert.alert('Success', 'Course deleted successfully');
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

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Courses</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={navigateToCreateCourse}
        >
          <Icon name="plus" size={24} color="white" />
        </TouchableOpacity>
      </View>
      
      {nextDeadline && (
        <NextDeadlineCard deadline={nextDeadline} colors={colors} />
      )}

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          // Use isUserCreator property which is properly set by courseService
          const isCreator = Boolean(item.isUserCreator);
          
          // Log each course when rendering
          console.log('Rendering course:', {
            courseId: item.id,
            courseName: item.name,
            createdBy: item.createdBy,
            created_by: item.created_by,
            role: item.role,
            isUserCreator: item.isUserCreator,
            isCreator
          });
          
          return (
            <CourseCard
              course={item}
              onPress={() => navigateToCourse(item)}
              onLongPress={() => handleLongPress(item)}
              colors={colors}
              isCreator={isCreator}
            />
          );
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="book-variant-multiple" size={48} color={colors.disabled || '#BDBDBD'} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              You haven't joined any courses yet
            </Text>
            <TouchableOpacity
              style={[styles.createCourseButton, { backgroundColor: colors.primary }]}
              onPress={navigateToCreateCourse}
            >
              <Text style={styles.createCourseButtonText}>Create or Join Course</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      
      {/* Action Modal (shown on long press) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isActionModalVisible}
        onRequestClose={() => setIsActionModalVisible(false)}
      >
        {isActionModalVisible && selectedCourse && (() => {
          // More debugging for the modal display condition
          const isCreatorCamelCase = user?.id === selectedCourse.createdBy;
          const isCreatorSnakeCase = user?.id === selectedCourse.created_by;
          
          console.log('Modal rendering check:', {
            courseId: selectedCourse.id,
            createdBy: selectedCourse.createdBy,
            created_by: selectedCourse.created_by,
            currentUserId: user?.id,
            isCreatorCamelCase,
            isCreatorSnakeCase,
            isCreatorEither: isCreatorCamelCase || isCreatorSnakeCase
          });
          
          return null;
        })()}
        
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsActionModalVisible(false)}
        >
          <View 
            style={[styles.actionModal, { backgroundColor: colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <Text style={[styles.actionModalTitle, { color: colors.text }]}>
              {selectedCourse?.name}
            </Text>
            
            {/* Create a function to check if user is creator and log the result */}
            {(() => {
              if (!selectedCourse || !user) return null;
              
              const isCreatorCamelCase = user.id === selectedCourse.createdBy;
              const isCreatorSnakeCase = user.id === selectedCourse.created_by;
              const hasCreatorRole = selectedCourse.role === 'creator' || selectedCourse.role === 'owner';
              const isCreator = selectedCourse.isUserCreator || isCreatorCamelCase || isCreatorSnakeCase || hasCreatorRole;
              
              console.log('Action modal condition evaluation:', {
                isCreator,
                isUserCreator: selectedCourse.isUserCreator,
                isCreatorCamelCase,
                isCreatorSnakeCase,
                hasCreatorRole,
                userId: user.id,
                createdBy: selectedCourse.createdBy,
                created_by: selectedCourse.created_by,
                role: selectedCourse.role
              });
              
              return null;
            })()}
            
            {/* Only show edit and delete options if the user is the creator */}
            {selectedCourse && selectedCourse.isUserCreator && (
              <>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleEditCourse}
                >
                  <Icon name="pencil" size={20} color={colors.primary} />
                  <Text style={[styles.actionButtonText, { color: colors.text }]}>
                    Edit Course
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleDeleteCourse}
                >
                  <Icon name="delete" size={20} color={colors.error} />
                  <Text style={[styles.actionButtonText, { color: colors.text }]}>
                    Delete Course
                  </Text>
                </TouchableOpacity>
              </>
            )}
            
            {/* Always show course info and view button regardless of creator status */}
            {selectedCourse && (
              <View style={styles.courseModalInfo}>
                <View style={styles.courseInfoRow}>
                  <Icon name="calendar-text" size={18} color={colors.primary} />
                  <Text style={[styles.courseInfoText, { color: colors.text }]}>
                    {selectedCourse.semester}
                  </Text>
                </View>
                {selectedCourse.inviteCode && (
                  <View style={styles.courseInfoRow}>
                    <Icon name="key" size={18} color={colors.primary} />
                    <Text style={[styles.courseInfoText, { color: colors.text }]}>
                      Invite Code: {selectedCourse.inviteCode}
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  style={[styles.viewCourseButton, { backgroundColor: colors.primary }]}
                  onPress={() => {
                    setIsActionModalVisible(false);
                    if (selectedCourse) {
                      navigateToCourse(selectedCourse);
                    }
                  }}
                >
                  <Text style={styles.viewCourseButtonText}>View Course</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
      
      {/* Edit Course Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.editModal, { backgroundColor: colors.background }]}>
            <Text style={[styles.editModalTitle, { color: colors.text }]}>Edit Course</Text>
            
            <Text style={[styles.inputLabel, { color: colors.text }]}>Course Name</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border
              }]}
              placeholder="Enter course name"
              placeholderTextColor={colors.placeholder}
              value={courseName}
              onChangeText={setCourseName}
            />
            
            <Text style={[styles.inputLabel, { color: colors.text }]}>Semester</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border
              }]}
              placeholder="Enter semester (e.g., Fall 2025)"
              placeholderTextColor={colors.placeholder}
              value={courseSemester}
              onChangeText={setCourseSemester}
            />
            
            <View style={styles.editModalButtons}>
              <TouchableOpacity 
                style={[styles.editModalButton, { backgroundColor: colors.card }]}
                onPress={() => setIsEditModalVisible(false)}
                disabled={isSubmitting}
              >
                <Text style={[styles.editModalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.editModalButton, { 
                  backgroundColor: colors.primary,
                  opacity: isSubmitting ? 0.7 : 1
                }]}
                onPress={handleSaveCourse}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={[styles.editModalButtonText, { color: 'white' }]}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  courseCard: {
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  courseCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  courseSemester: {
    fontSize: 14,
  },
  creatorTag: {
    marginTop: 6,
  },
  creatorTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  courseIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deadlineCard: {
    borderRadius: 12,
    marginBottom: 20,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  deadlineHeader: {
    marginBottom: 12,
  },
  deadlineTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  deadlineContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deadlineInfo: {
    flex: 1,
  },
  deadlineName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  deadlineDate: {
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  createCourseButton: {
    padding: 12,
    borderRadius: 8,
  },
  createCourseButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // Action modal styles
  actionModal: {
    width: '80%',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
  // Course modal info styles for non-creator
  courseModalInfo: {
    marginTop: 8,
  },
  courseInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  courseInfoText: {
    fontSize: 16,
    marginLeft: 10,
  },
  viewCourseButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  viewCourseButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  // Edit modal styles
  editModal: {
    width: '100%',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  editModalTitle: {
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
  editModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  editModalButton: {
    flex: 1,
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  editModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DashboardScreen;
