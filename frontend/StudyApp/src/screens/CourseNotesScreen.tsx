import React, { useEffect, useState } from 'react';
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
  Image,
  Share,
  Platform,
  Linking,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { CourseTabParamList, Course, Note } from '../types';
import { useTheme } from '../hooks/useTheme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { courseService } from '../services/courseService';
import * as DocumentPicker from 'expo-document-picker';
import * as WebBrowser from 'expo-web-browser';

type CourseNotesScreenProps = {
  navigation: NativeStackNavigationProp<CourseTabParamList, 'Notes'>;
  route: RouteProp<CourseTabParamList, 'Notes'>;
};

const CourseNotesScreen: React.FC<CourseNotesScreenProps> = ({ route }) => {
  const { course } = route.params;
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showNoteOptionsModal, setShowNoteOptionsModal] = useState(false);
  
  // Form state for adding new note
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<any>(null);
  // For editing a note
  const [editTitle, setEditTitle] = useState('');
  
  const { theme } = useTheme();

  const loadNotes = async () => {
    try {
      const notesData = await courseService.getNotesByCourse(course.id);
      console.log('Loaded notes:', notesData);
      
      // Debug file URLs
      notesData.forEach((note, index) => {
        console.log(`Note ${index} URL:`, note.fileUrl);
        if (note.fileUrl) {
          console.log(`Note ${index} URL encoded:`, encodeURIComponent(note.fileUrl));
        }
      });
      
      // Sort by newest first
      notesData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNotes(notesData);
    } catch (error) {
      console.error('Error loading notes:', error);
      Alert.alert('Error', 'Failed to load notes');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [course.id]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotes();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadNotes();
      return;
    }

    try {
      setIsLoading(true);
      const searchResults = await courseService.searchNotes(course.id, searchQuery);
      setNotes(searchResults);
    } catch (error) {
      console.error('Error searching notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const pickDocument = async () => {
    try {
      console.log('Starting document picker...');
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      
      console.log('Document picker result:', JSON.stringify(result));
      
      if (!result.canceled) {
        // Result contains an array of assets
        if (result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          console.log('Document selected successfully:', asset.name);
          setSelectedFile(asset);
        }
      } else {
        console.log('Document selection cancelled');
      }
    } catch (error: any) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to select document: ' + (error.message || 'Unknown error'));
    }
  };

  const handleUploadNote = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!selectedFile) {
      Alert.alert('Error', 'Please select a file');
      return;
    }

    try {
      console.log('Starting file upload with:', {
        courseId: course.id,
        title: title,
        fileDetails: {
          name: selectedFile.name,
          uri: selectedFile.uri,
          type: selectedFile.mimeType,
          size: selectedFile.size
        }
      });
      
      // Show loading indicator
      setIsLoading(true);
      
      await courseService.uploadNote(
        course.id,
        title,
        selectedFile
      );
      
      // Reset form and close modal
      setTitle('');
      setSelectedFile(null);
      setShowAddModal(false);
      
      // Show success message
      Alert.alert('Success', 'Note uploaded successfully');
      
      // Reload notes
      loadNotes();
    } catch (error: any) {
      console.error('Error uploading note:', error);
      
      // Create a user-friendly error message
      let errorMessage = 'Failed to upload note. Please try again.';
      
      if (error.response) {
        // The server responded with an error
        if (error.response.data && error.response.data.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please try a smaller file or a different format.';
        } else if (error.response.status === 413) {
          errorMessage = 'File is too large. Please try a smaller file.';
        } else if (error.response.status === 401) {
          errorMessage = 'You are not authorized. Please log in again.';
        }
      } else if (error.message) {
        // No response from server but we have an error message
        errorMessage = `Upload failed: ${error.message}`;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateNoteTitle = async () => {
    if (!selectedNote) return;
    if (!editTitle.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      setIsLoading(true);
      
      await courseService.updateNoteTitle(
        selectedNote.id,
        editTitle
      );
      
      // Reset form and close modal
      setEditTitle('');
      setShowEditModal(false);
      setSelectedNote(null);
      
      // Show success message
      Alert.alert('Success', 'Note title updated successfully');
      
      // Reload notes
      loadNotes();
    } catch (error: any) {
      console.error('Error updating note title:', error);
      
      // Create a user-friendly error message
      let errorMessage = 'Failed to update note title. Please try again.';
      
      if (error.response) {
        // The server responded with an error
        if (error.response.data && error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      } else if (error.message) {
        errorMessage = `Update failed: ${error.message}`;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = (note: Note) => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${note.title}"?`,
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
              setIsLoading(true);
              await courseService.deleteNote(note.id);
              
              // Close any open modals
              setShowNoteOptionsModal(false);
              if (selectedNote?.id === note.id) {
                setSelectedNote(null);
              }
              
              // Reload notes
              loadNotes();
              
              // Show success message
              Alert.alert('Success', 'Note deleted successfully');
            } catch (error: any) {
              console.error('Error deleting note:', error);
              
              let errorMessage = 'Failed to delete note. Please try again.';
              
              if (error.response) {
                if (error.response.data && error.response.data.error) {
                  errorMessage = error.response.data.error;
                }
              } else if (error.message) {
                errorMessage = `Delete failed: ${error.message}`;
              }
              
              Alert.alert('Error', errorMessage);
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getFileTypeIcon = (fileUrl: string) => {
    const extension = fileUrl.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'pdf':
        return 'file-pdf-box';
      case 'doc':
      case 'docx':
        return 'file-word-box';
      case 'xls':
      case 'xlsx':
        return 'file-excel-box';
      case 'ppt':
      case 'pptx':
        return 'file-powerpoint-box';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return 'file-image-box';
      default:
        return 'file-document-box';
    }
  };

  const getFixedUrl = (url: string): string => {
    if (!url) {
      console.error('URL is undefined or null');
      return '';
    }
  
    // Fix for URLs with spaces or special characters
    let fixedUrl = url;
    
    // Supabase public URLs can sometimes have double-encoded characters
    // First, try to decode once to normalize
    try {
      // Don't decode if it doesn't have percent encoding
      if (fixedUrl.includes('%')) {
        const decodedOnce = decodeURIComponent(fixedUrl);
        // Then encode properly for a URL
        fixedUrl = encodeURI(decodedOnce);
      } else {
        // If no percent encoding, just ensure proper encoding
        fixedUrl = encodeURI(fixedUrl);
      }
    } catch (e) {
      console.error('Error processing URL:', e);
      // If decoding fails, just encode as is
      fixedUrl = encodeURI(fixedUrl);
    }
    
    // Add special handling for Android
    if (Platform.OS === 'android') {
      // Ensure the scheme is https:// if it's not already
      if (!fixedUrl.startsWith('http')) {
        fixedUrl = 'https://' + fixedUrl;
      }
    }
    
    return fixedUrl;
  };
  
  const openNote = async (note: Note) => {
    try {
      console.log('Opening note:', note.fileUrl);
      const fixedUrl = getFixedUrl(note.fileUrl);
      console.log('Opening with fixed URL:', fixedUrl);
      
      // Show a loading indicator
      Alert.alert('Opening File', 'Please wait while we open the file...');
      
      const result = await WebBrowser.openBrowserAsync(fixedUrl);
      console.log('WebBrowser result:', result);
      
      if (result.type === 'cancel') {
        console.log('User canceled opening the file');
      }
    } catch (error) {
      console.error('Error opening note:', error);
      Alert.alert(
        'Error Opening File', 
        'There was a problem opening the file. The URL may be invalid or the file may no longer exist. ' +
        'If this problem persists, please contact support.',
        [
          { 
            text: 'Try Again', 
            onPress: () => openNote(note) 
          },
          { 
            text: 'Cancel', 
            style: 'cancel' 
          },
          {
            text: 'Show URL',
            onPress: () => {
              Alert.alert('File URL', note.fileUrl);
            }
          }
        ]
      );
    }
  };

  const handleNotePress = (note: Note) => {
    setSelectedNote(note);
    setShowNoteOptionsModal(true);
  };

  const renderNoteItem = ({ item }: { item: Note }) => {
    return (
      <TouchableOpacity
        style={[styles.noteItem, { backgroundColor: theme.colors.card }]}
        onPress={() => handleNotePress(item)}
      >
        <View style={[styles.noteIconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
          <Icon name={getFileTypeIcon(item.fileUrl)} size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.noteInfo}>
          <Text style={[styles.noteTitle, { color: theme.colors.text }]}>
            {item.title}
          </Text>
          <Text style={[styles.noteUploadInfo, { color: theme.colors.placeholder }]}>
            Uploaded by: {item.uploadedByName || 'Unknown'} • {formatDate(item.createdAt)}
          </Text>
        </View>
        <Icon name="chevron-right" size={20} color={theme.colors.placeholder} />
      </TouchableOpacity>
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
              Upload New Note
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAddModal(false)}
            >
              <Icon name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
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
            placeholder="Enter note title"
            placeholderTextColor={theme.colors.placeholder}
            value={title}
            onChangeText={setTitle}
          />
          
          <Text style={[styles.inputLabel, { color: theme.colors.text }]}>File</Text>
          <TouchableOpacity
            style={[
              styles.filePicker,
              { 
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border 
              }
            ]}
            onPress={pickDocument}
          >
            {selectedFile ? (
              <Text style={[styles.fileSelected, { color: theme.colors.text }]}>
                {selectedFile.name}
              </Text>
            ) : (
              <Text style={[styles.filePlaceholder, { color: theme.colors.placeholder }]}>
                Select a file
              </Text>
            )}
            <Icon name="file-upload" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.uploadButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleUploadNote}
          >
            <Text style={styles.uploadButtonText}>Upload Note</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const shareNote = async (note: Note) => {
    try {
      const fixedUrl = getFixedUrl(note.fileUrl);
      console.log('Sharing with fixed URL:', fixedUrl);
      
      const result = await Share.share({
        title: note.title,
        message: `Check out this note: ${note.title}`,
        url: fixedUrl // iOS only
      });
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
          console.log('Shared with activity type:', result.activityType);
        } else {
          // shared
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing note:', error);
      Alert.alert('Error', 'Failed to share the file. Please try again.');
    }
  };
  
  const downloadFile = async (note: Note) => {
    try {
      const fixedUrl = getFixedUrl(note.fileUrl);
      console.log('Downloading with fixed URL:', fixedUrl);
      
      Alert.alert('Downloading File', 'The file will open in your browser where you can download it.');
      
      // Try WebBrowser first (works well on both iOS and Android)
      try {
        await WebBrowser.openBrowserAsync(fixedUrl);
        return;
      } catch (webError) {
        console.error('WebBrowser error:', webError);
        // If WebBrowser fails, try Linking
      }
      
      // Fallback to Linking API
      const canOpen = await Linking.canOpenURL(fixedUrl);
      if (canOpen) {
        await Linking.openURL(fixedUrl);
      } else {
        throw new Error(`Cannot open URL: ${fixedUrl}`);
      }
    } catch (error) {
      console.error('Error downloading file:', error);
      Alert.alert(
        'Error Downloading File', 
        'There was a problem downloading the file. Please try again or use a different browser.',
        [
          { text: 'OK' },
          { 
            text: 'Copy URL',
            onPress: () => {
              // Clipboard API would be used here, but it requires additional imports
              Alert.alert('URL Info', note.fileUrl);
            }
          }
        ]
      );
    }
  };

  const renderNoteOptionsModal = () => (
    <Modal
      visible={showNoteOptionsModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowNoteOptionsModal(false)}
    >
      <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={[styles.noteOptionsModalContent, { backgroundColor: theme.colors.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              {selectedNote?.title}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowNoteOptionsModal(false)}
            >
              <Icon name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            style={[styles.noteOptionButton, { borderBottomColor: theme.colors.border }]}
            onPress={() => {
              setShowNoteOptionsModal(false);
              if (selectedNote) {
                openNote(selectedNote);
              }
            }}
          >
            <Icon name="open-in-new" size={24} color={theme.colors.primary} />
            <Text style={[styles.noteOptionText, { color: theme.colors.text }]}>
              Open File in Browser
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.noteOptionButton, { borderBottomColor: theme.colors.border }]}
            onPress={() => {
              setShowNoteOptionsModal(false);
              if (selectedNote) {
                downloadFile(selectedNote);
              }
            }}
          >
            <Icon name="download" size={24} color={theme.colors.primary} />
            <Text style={[styles.noteOptionText, { color: theme.colors.text }]}>
              Download File
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.noteOptionButton, { borderBottomColor: theme.colors.border }]}
            onPress={() => {
              setShowNoteOptionsModal(false);
              if (selectedNote) {
                shareNote(selectedNote);
              }
            }}
          >
            <Icon name="share-variant" size={24} color={theme.colors.primary} />
            <Text style={[styles.noteOptionText, { color: theme.colors.text }]}>
              Share File
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.noteOptionButton, { borderBottomColor: theme.colors.border }]}
            onPress={() => {
              setShowNoteOptionsModal(false);
              if (selectedNote) {
                setEditTitle(selectedNote.title);
                setShowEditModal(true);
              }
            }}
          >
            <Icon name="pencil" size={24} color={theme.colors.primary} />
            <Text style={[styles.noteOptionText, { color: theme.colors.text }]}>
              Edit Title
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.noteOptionButton, { borderBottomColor: theme.colors.border }]}
            onPress={() => {
              setShowNoteOptionsModal(false);
              if (selectedNote) {
                handleDeleteNote(selectedNote);
              }
            }}
          >
            <Icon name="delete" size={24} color="#FF3B30" />
            <Text style={[styles.noteOptionText, { color: "#FF3B30" }]}>
              Delete Note
            </Text>
          </TouchableOpacity>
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
      <View style={styles.searchContainer}>
        <View 
          style={[
            styles.searchBar, 
            { 
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border 
            }
          ]}
        >
          <Icon name="magnify" size={20} color={theme.colors.placeholder} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text }]}
            placeholder="Search notes..."
            placeholderTextColor={theme.colors.placeholder}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => {
                setSearchQuery('');
                loadNotes();
              }}
            >
              <Icon name="close" size={20} color={theme.colors.placeholder} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Icon name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderNoteItem}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="file-document-multiple-outline" size={48} color={theme.colors.disabled} />
            <Text style={[styles.emptyText, { color: theme.colors.text }]}>
              No notes uploaded yet
            </Text>
            <TouchableOpacity
              style={[styles.emptyAddButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.emptyAddButtonText}>Upload Note</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      
      {renderAddModal()}
      {renderNoteOptionsModal()}
      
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
                Edit Note Title
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowEditModal(false)}
              >
                <Icon name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
            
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
              placeholder="Enter note title"
              placeholderTextColor={theme.colors.placeholder}
              value={editTitle}
              onChangeText={setEditTitle}
            />
            
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleUpdateNoteTitle}
            >
              <Text style={styles.uploadButtonText}>Update Title</Text>
            </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  noteIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  noteInfo: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  noteUploadInfo: {
    fontSize: 12,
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
    textAlign: 'center',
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
  },
  noteOptionsModalContent: {
    width: '90%',
    borderRadius: 16,
    padding: 0,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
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
    marginBottom: 16,
  },
  filePicker: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  filePlaceholder: {
    fontSize: 16,
  },
  fileSelected: {
    fontSize: 16,
  },
  uploadButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  noteOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  noteOptionText: {
    fontSize: 16,
    marginLeft: 16,
  },
});

export default CourseNotesScreen;
