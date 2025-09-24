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
  ScrollView,
  Alert,
  Animated,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { CourseTabParamList, Course, Deadline } from '../types';
import { useTheme } from '../hooks/useTheme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { courseService } from '../services/courseService';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar, CalendarProps, DateData } from 'react-native-calendars';

type CourseDeadlinesScreenProps = {
  navigation: NativeStackNavigationProp<CourseTabParamList, 'Deadlines'>;
  route: RouteProp<CourseTabParamList, 'Deadlines'>;
};

const CourseDeadlinesScreen: React.FC<CourseDeadlinesScreenProps> = ({ route }) => {
  const { course } = route.params;
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // For notifications
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const notificationOpacity = useRef(new Animated.Value(0)).current;
  
  // For calendar view
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  // Form state for adding new deadline
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date());
  const [type, setType] = useState<'assignment' | 'quiz' | 'exam'>('assignment');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const { theme } = useTheme();

  const loadDeadlines = async () => {
    try {
      // First, clean up any expired deadlines
      await courseService.cleanExpiredDeadlines(course.id)
        .then((activeDeadlines) => {
          // Sort by due date (ascending)
          activeDeadlines.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
          setDeadlines(activeDeadlines);
          
          // Check if any deadlines were deleted (by comparing the count before and after)
          const countBefore = deadlines.length;
          const countAfter = activeDeadlines.length;
          const deletedCount = countBefore - countAfter;
          
          if (deletedCount > 0 && countBefore > 0) {
            // Show notification about deleted deadlines
            setNotificationMessage(`${deletedCount} expired ${deletedCount === 1 ? 'deadline' : 'deadlines'} automatically removed`);
            setShowNotification(true);
            
            // Animate notification
            Animated.sequence([
              Animated.timing(notificationOpacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true
              }),
              Animated.delay(3000),
              Animated.timing(notificationOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true
              })
            ]).start(() => {
              setShowNotification(false);
            });
          }
        })
        .catch(error => {
          console.error('Error cleaning expired deadlines:', error);
          // If cleanup fails, fall back to regular loading
          return courseService.getDeadlinesByCourse(course.id);
        });
    } catch (error) {
      console.error('Error loading deadlines:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDeadlines();
  }, [course.id]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDeadlines();
  };

  const handleAddDeadline = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      console.log('Creating deadline with data:', {
        courseId: course.id,
        title,
        dueDate: dueDate.toISOString(),
        type,
        description
      });
      
      await courseService.createDeadline(
        course.id,
        title,
        dueDate.toISOString(),
        type,
        description
      );
      
      // Reset form and close modal
      setTitle('');
      setDescription('');
      setDueDate(new Date());
      setType('assignment');
      setShowAddModal(false);
      
      // Reload deadlines
      loadDeadlines();
    } catch (error: any) {
      console.error('Error creating deadline:', error);
      
      // More detailed error message
      let errorMessage = 'Failed to create deadline';
      if (error?.response) {
        console.error('Error response:', error.response.data);
        errorMessage = error.response.data?.error || 
                       error.response.data?.message || 
                       `Server error: ${error.response.status}`;
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  const handleEditDeadline = async () => {
    if (!editingDeadline) return;
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      console.log('Updating deadline with data:', {
        id: editingDeadline.id,
        title,
        notes: description,
        dueDate: dueDate.toISOString(),
        type
      });
      
      await courseService.updateDeadline(
        editingDeadline.id,
        {
          title,
          notes: description,
          dueDate: dueDate.toISOString(),
          type
        }
      );
      
      // Reset form and close modal
      setTitle('');
      setDescription('');
      setDueDate(new Date());
      setType('assignment');
      setShowEditModal(false);
      setEditingDeadline(null);
      
      // Reload deadlines
      loadDeadlines();
    } catch (error: any) {
      console.error('Error updating deadline:', error);
      
      // More detailed error message
      let errorMessage = 'Failed to update deadline';
      if (error?.response) {
        console.error('Error response:', error.response.data);
        errorMessage = error.response.data?.error || 
                       error.response.data?.message || 
                       `Server error: ${error.response.status}`;
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  const handleDeleteDeadline = (deadline: Deadline) => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${deadline.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await courseService.deleteDeadline(deadline.id);
              loadDeadlines();
            } catch (error: any) {
              console.error('Error deleting deadline:', error);
              
              let errorMessage = 'Failed to delete deadline';
              if (error?.response) {
                errorMessage = error.response.data?.error || 
                              error.response.data?.message || 
                              `Server error: ${error.response.status}`;
              }
              
              Alert.alert('Error', errorMessage);
            }
          }
        }
      ]
    );
  };

  const handleEditPress = (deadline: Deadline) => {
    setEditingDeadline(deadline);
    setTitle(deadline.title);
    setDescription(deadline.notes || '');
    setDueDate(new Date(deadline.dueDate));
    setType(deadline.type as 'assignment' | 'quiz' | 'exam');
    setShowEditModal(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDeadlineIcon = (deadlineType: string) => {
    switch (deadlineType) {
      case 'assignment':
        return 'file-document-outline';
      case 'quiz':
        return 'clipboard-list-outline';
      case 'exam':
        return 'file-certificate-outline';
      default:
        return 'calendar-clock'; // Fallback icon for any unexpected types
    }
  };

  const renderDeadlineItem = ({ item }: { item: Deadline }) => {
    const isUpcoming = new Date(item.dueDate) >= new Date();
    const isPastDue = new Date(item.dueDate) < new Date();
    
    return (
      <View 
        style={[
          styles.deadlineItem, 
          { 
            backgroundColor: theme.colors.card,
            borderLeftColor: isPastDue 
              ? theme.colors.error 
              : theme.colors.primary,
          }
        ]}
      >
        <View style={[styles.deadlineIconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
          <Icon name={getDeadlineIcon(item.type)} size={20} color={theme.colors.primary} />
        </View>
        <View style={styles.deadlineInfo}>
          <Text style={[styles.deadlineTitle, { color: theme.colors.text }]}>
            {item.title}
          </Text>
          {item.notes && (
            <Text 
              style={[styles.deadlineDescription, { color: theme.colors.placeholder }]}
              numberOfLines={2}
            >
              {item.notes}
            </Text>
          )}
          <Text 
            style={[
              styles.deadlineDate, 
              { 
                color: isPastDue ? theme.colors.error : theme.colors.text 
              }
            ]}
          >
            Due: {formatDate(item.dueDate)}
            {isPastDue && ' (Past Due)'}
          </Text>
        </View>
        <View style={styles.deadlineActions}>
          <View style={styles.deadlineTypeContainer}>
            <Text 
              style={[
                styles.deadlineType, 
                { 
                  color: theme.colors.background,
                  backgroundColor: 
                    item.type === 'assignment' ? theme.colors.primary :
                    item.type === 'quiz' ? theme.colors.warning : 
                    item.type === 'exam' ? theme.colors.error :
                    theme.colors.placeholder
                }
              ]}
            >
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleEditPress(item)}
            >
              <Icon name="pencil" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleDeleteDeadline(item)}
            >
              <Icon name="delete" size={16} color={theme.colors.error} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderCalendarView = () => {
    // Create marked dates object for the calendar
    const markedDates: any = {};
    const todayDate = new Date().toISOString().split('T')[0]; // Today's date in YYYY-MM-DD format
    
    // Mark today's date
    markedDates[todayDate] = { 
      selected: todayDate === calendarSelectedDate,
      selectedColor: theme.colors.primary,
      marked: todayDate === calendarSelectedDate,
      dotColor: 'white'
    };
    
    // Mark dates with deadlines
    deadlines.forEach(deadline => {
      const dateStr = new Date(deadline.dueDate).toISOString().split('T')[0];
      
      // Determine the dot color based on deadline type
      let dotColor;
      switch(deadline.type) {
        case 'assignment':
          dotColor = theme.colors.primary;
          break;
        case 'quiz':
          dotColor = theme.colors.warning;
          break;
        case 'exam':
          dotColor = theme.colors.error;
          break;
        default:
          dotColor = theme.colors.placeholder;
      }
      
      // If this date already has markings, add to them
      if (markedDates[dateStr]) {
        // If we already have dots, add another one
        if (markedDates[dateStr].dots) {
          markedDates[dateStr].dots.push({
            key: deadline.id,
            color: dotColor,
          });
        } else {
          // Convert a single dot to an array of dots
          markedDates[dateStr].dots = [{
            key: deadline.id,
            color: dotColor,
          }];
        }
        
        // If this is the selected date, make sure it's marked as selected
        if (dateStr === calendarSelectedDate) {
          markedDates[dateStr].selected = true;
          markedDates[dateStr].selectedColor = theme.colors.primary;
        }
      } else {
        // Create new marking for this date
        markedDates[dateStr] = {
          dots: [{
            key: deadline.id,
            color: dotColor,
          }],
          // If it's the selected date, mark it as selected
          selected: dateStr === calendarSelectedDate,
          selectedColor: dateStr === calendarSelectedDate ? theme.colors.primary : undefined,
        };
      }
    });
    
    // Make sure the selected date is always marked even if it has no deadlines
    if (!markedDates[calendarSelectedDate]) {
      markedDates[calendarSelectedDate] = {
        selected: true,
        selectedColor: theme.colors.primary
      };
    }
    
    // Filtered deadlines for the selected date
    const filteredDeadlines = deadlines.filter(deadline => {
      const deadlineDate = new Date(deadline.dueDate).toISOString().split('T')[0];
      return deadlineDate === calendarSelectedDate;
    });
    
    const handleDayPress = (day: DateData) => {
      setCalendarSelectedDate(day.dateString);
    };
    
    return (
      <View style={styles.calendarContainer}>
        <Calendar
          theme={{
            calendarBackground: theme.colors.card,
            textSectionTitleColor: theme.colors.text,
            textSectionTitleDisabledColor: theme.colors.disabled,
            selectedDayBackgroundColor: theme.colors.primary,
            selectedDayTextColor: '#ffffff',
            todayTextColor: theme.colors.primary,
            dayTextColor: theme.colors.text,
            textDisabledColor: theme.colors.disabled,
            dotColor: theme.colors.primary,
            selectedDotColor: '#ffffff',
            arrowColor: theme.colors.primary,
            disabledArrowColor: theme.colors.disabled,
            monthTextColor: theme.colors.text,
            indicatorColor: theme.colors.primary,
          }}
          markingType={'multi-dot'}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          enableSwipeMonths
          current={calendarSelectedDate}
        />
        
        <View style={styles.calendarDayHeader}>
          <Text style={[styles.calendarDayTitle, { color: theme.colors.text }]}>
            {new Date(calendarSelectedDate).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            })}
          </Text>
          <Text style={[styles.calendarDaySubtitle, { color: theme.colors.placeholder }]}>
            {filteredDeadlines.length} {filteredDeadlines.length === 1 ? 'deadline' : 'deadlines'}
          </Text>
        </View>
        
        {filteredDeadlines.length > 0 ? (
          <FlatList
            data={filteredDeadlines}
            keyExtractor={(item) => item.id}
            renderItem={renderDeadlineItem}
            contentContainerStyle={styles.calendarListContent}
          />
        ) : (
          <View style={styles.calendarEmptyContainer}>
            <Icon name="calendar-blank-outline" size={40} color={theme.colors.disabled} />
            <Text style={[styles.calendarEmptyText, { color: theme.colors.placeholder }]}>
              No deadlines on this date
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderAddModal = () => (
    <Modal
      visible={showAddModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAddModal(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Add New Deadline
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAddModal(false)}
            >
              <Icon name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.formScroll}>
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Title</Text>
            <TextInput
              style={[
                styles.input,
                { 
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border 
                }
              ]}
              placeholder="Enter deadline title"
              placeholderTextColor={theme.colors.placeholder}
              value={title}
              onChangeText={setTitle}
            />
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Description (Optional)</Text>
            <TextInput
              style={[
                styles.textArea,
                { 
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border 
                }
              ]}
              placeholder="Enter description"
              placeholderTextColor={theme.colors.placeholder}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Due Date</Text>
            <TouchableOpacity
              style={[
                styles.datePickerButton,
                { 
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border 
                }
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={{ color: theme.colors.text }}>
                {dueDate.toLocaleDateString()}
              </Text>
              <Icon name="calendar" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={dueDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setDueDate(selectedDate);
                  }
                }}
              />
            )}
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Type</Text>
            <View style={styles.typeContainer}>
              {(['assignment', 'quiz', 'exam'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.typeButton,
                    { 
                      backgroundColor: type === t ? theme.colors.primary : theme.colors.surface,
                      borderColor: theme.colors.border 
                    }
                  ]}
                  onPress={() => setType(t)}
                >
                  <Text 
                    style={{ 
                      color: type === t ? 'white' : theme.colors.text,
                      fontWeight: type === t ? 'bold' : 'normal'
                    }}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleAddDeadline}
            >
              <Text style={styles.addButtonText}>Add Deadline</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderEditModal = () => (
    <Modal
      visible={showEditModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowEditModal(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Edit Deadline
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setShowEditModal(false);
                setEditingDeadline(null);
              }}
            >
              <Icon name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.formScroll}>
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Title</Text>
            <TextInput
              style={[
                styles.input,
                { 
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border 
                }
              ]}
              placeholder="Enter deadline title"
              placeholderTextColor={theme.colors.placeholder}
              value={title}
              onChangeText={setTitle}
            />
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Description (Optional)</Text>
            <TextInput
              style={[
                styles.textArea,
                { 
                  backgroundColor: theme.colors.surface,
                  color: theme.colors.text,
                  borderColor: theme.colors.border 
                }
              ]}
              placeholder="Enter description"
              placeholderTextColor={theme.colors.placeholder}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Due Date</Text>
            <TouchableOpacity
              style={[
                styles.datePickerButton,
                { 
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border 
                }
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={{ color: theme.colors.text }}>
                {dueDate.toLocaleDateString()}
              </Text>
              <Icon name="calendar" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
            
            {showDatePicker && (
              <DateTimePicker
                value={dueDate}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setDueDate(selectedDate);
                  }
                }}
              />
            )}
            
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Type</Text>
            <View style={styles.typeContainer}>
              {(['assignment', 'quiz', 'exam'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.typeButton,
                    { 
                      backgroundColor: type === t ? theme.colors.primary : theme.colors.surface,
                      borderColor: theme.colors.border 
                    }
                  ]}
                  onPress={() => setType(t)}
                >
                  <Text 
                    style={{ 
                      color: type === t ? 'white' : theme.colors.text,
                      fontWeight: type === t ? 'bold' : 'normal'
                    }}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleEditDeadline}
            >
              <Text style={styles.addButtonText}>Update Deadline</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <View style={[styles.viewToggle, { backgroundColor: theme.colors.card }]}>
          <TouchableOpacity
            style={[
              styles.viewToggleButton,
              viewMode === 'list' && [styles.activeToggle, { backgroundColor: theme.colors.primary }]
            ]}
            onPress={() => setViewMode('list')}
          >
            <Icon 
              name="format-list-bulleted" 
              size={20} 
              color={viewMode === 'list' ? 'white' : theme.colors.text} 
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewToggleButton,
              viewMode === 'calendar' && [styles.activeToggle, { backgroundColor: theme.colors.primary }]
            ]}
            onPress={() => setViewMode('calendar')}
          >
            <Icon 
              name="calendar-month" 
              size={20} 
              color={viewMode === 'calendar' ? 'white' : theme.colors.text} 
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.addDeadlineButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Icon name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>
      
      {viewMode === 'list' ? (
        <FlatList
          data={deadlines}
          keyExtractor={(item) => item.id}
          renderItem={renderDeadlineItem}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Icon name="calendar-alert" size={48} color={theme.colors.disabled} />
              <Text style={[styles.emptyText, { color: theme.colors.text }]}>
                No deadlines yet
              </Text>
              <TouchableOpacity
                style={[styles.emptyAddButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => setShowAddModal(true)}
              >
                <Text style={styles.emptyAddButtonText}>Add Deadline</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        renderCalendarView()
      )}
      
      {renderAddModal()}
      {renderEditModal()}
      
      {/* Notification for auto-deleted deadlines */}
      {showNotification && (
        <Animated.View 
          style={[
            styles.notification, 
            { 
              backgroundColor: theme.colors.warning + 'E6',
              opacity: notificationOpacity 
            }
          ]}
        >
          <View style={styles.notificationContent}>
            <Icon name="clock-alert-outline" size={20} color="white" />
            <Text style={styles.notificationText}>{notificationMessage}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    padding: 16,
  },
  viewToggle: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
  },
  viewToggleButton: {
    padding: 10,
    width: 50,
    alignItems: 'center',
  },
  activeToggle: {
    borderRadius: 8,
  },
  addDeadlineButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  deadlineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  deadlineIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deadlineInfo: {
    flex: 1,
  },
  deadlineTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  deadlineDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  deadlineDate: {
    fontSize: 14,
    fontWeight: '500',
  },
  deadlineActions: {
    alignItems: 'flex-end',
  },
  deadlineTypeContainer: {
    marginBottom: 8,
  },
  deadlineType: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  calendarContainer: {
    flex: 1,
  },
  calendarPlaceholder: {
    fontSize: 16,
    textAlign: 'center',
  },
  calendarDayHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  calendarDayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  calendarDaySubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  calendarListContent: {
    padding: 16,
  },
  calendarEmptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  calendarEmptyText: {
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyAddButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyAddButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  formScroll: {
    maxHeight: '90%',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  datePickerButton: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  addButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  // Notification styles
  notification: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationText: {
    color: 'white',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default CourseDeadlinesScreen;
