import api from './authService';
import { Platform } from 'react-native';
import { Course, Deadline, Note } from '../types';

export const courseService = {
  getAllCourses: async (): Promise<Course[]> => {
    try {
      const response = await api.get('/courses');
      
      // Log the entire response to see everything we're getting
      console.log('FULL COURSES RESPONSE:', JSON.stringify(response.data, null, 2));
      
      // Extract the courses array from the response
      const coursesData = response.data?.courses || [];
      
      // Log individual course data to see exactly what each course contains
      coursesData.forEach((course, index) => {
        console.log(`DETAILED COURSE ${index}:`, {
          id: course.id,
          name: course.name,
          created_by: course.created_by,
          createdBy: course.createdBy,
          role: course.role,
          all_properties: Object.keys(course)
        });
      });
      
      // Map backend snake_case to frontend camelCase
      const mappedCourses = coursesData.map((course: any) => {
        // Determine if the user is the creator based on role
        const isUserCreator = course.role === 'creator' || course.role === 'owner';
        
        // For debugging
        console.log(`Course ${course.name} creator check:`, {
          role: course.role,
          isUserCreator
        });
        
        return {
          id: course.id,
          name: course.name,
          semester: course.semester,
          createdBy: course.created_by || course.createdBy,
          created_by: course.created_by,
          inviteCode: course.invite_code || course.inviteCode,
          createdAt: course.created_at || course.createdAt,
          updatedAt: course.updated_at || course.updatedAt,
          role: course.role,
          isUserCreator  // Only true if the user is the actual creator
        };
      });
      
      return mappedCourses;
    } catch (error) {
      console.error('Error getting courses:', error);
      throw error;
    }
  },

  getCourseById: async (id: string): Promise<Course> => {
    try {
      const response = await api.get(`/courses/${id}`);
      // Extract the course object from the response
      const courseData = response.data?.course;
      if (!courseData) {
        throw new Error('Course data not found in the response');
      }
      
      // Check if user is creator based on role
      const isUserCreator = courseData.role === 'creator' || courseData.role === 'owner';
      
      // Map backend snake_case to frontend camelCase
      return {
        id: courseData.id,
        name: courseData.name,
        semester: courseData.semester,
        createdBy: courseData.created_by || courseData.createdBy,
        created_by: courseData.created_by,
        inviteCode: courseData.invite_code || courseData.inviteCode,
        createdAt: courseData.created_at || courseData.createdAt,
        updatedAt: courseData.updated_at || courseData.updatedAt,
        role: courseData.role,
        isUserCreator
      };
    } catch (error) {
      console.error(`Error getting course ${id}:`, error);
      throw error;
    }
  },

  createCourse: async (name: string, semester: string): Promise<Course> => {
    try {
      const response = await api.post('/courses', {
        name,
        semester,
      });
      
      // Extract the course object from the response
      const courseData = response.data?.course;
      if (!courseData) {
        throw new Error('Course data not found in the response');
      }
      
      console.log('Created course data:', JSON.stringify(courseData, null, 2));
      
      // When creating a course, the current user is definitely the creator
      // Map backend snake_case to frontend camelCase if needed
      return {
        id: courseData.id,
        name: courseData.name,
        semester: courseData.semester,
        createdBy: courseData.created_by || courseData.createdBy,
        created_by: courseData.created_by,
        inviteCode: courseData.invite_code || courseData.inviteCode,
        createdAt: courseData.created_at || courseData.createdAt,
        updatedAt: courseData.updated_at || courseData.updatedAt,
        isUserCreator: true, // The user creating the course is definitely the creator
        role: 'creator' // Set role explicitly
      };
    } catch (error) {
      console.error('Error creating course:', error);
      throw error;
    }
  },

  joinCourse: async (inviteCode: string): Promise<Course> => {
    try {
      const response = await api.post('/courses/join', {
        invite_code: inviteCode, // Changed from inviteCode to invite_code to match backend expectation
      });
      
      // Extract the course object from the response
      const courseData = response.data?.course;
      if (!courseData) {
        throw new Error('Course data not found in the response');
      }
      
      // Check user's role in the course
      const role = courseData.role || (response.data?.membership?.role);
      const isUserCreator = role === 'creator' || role === 'owner';
      
      // Map backend snake_case to frontend camelCase if needed
      return {
        id: courseData.id,
        name: courseData.name,
        semester: courseData.semester,
        createdBy: courseData.created_by || courseData.createdBy,
        created_by: courseData.created_by,
        inviteCode: courseData.invite_code || courseData.inviteCode,
        createdAt: courseData.created_at || courseData.createdAt,
        updatedAt: courseData.updated_at || courseData.updatedAt,
        role: role,
        isUserCreator
      };
    } catch (error) {
      console.error('Error joining course:', error);
      throw error;
    }
  },

  updateCourse: async (
    courseId: string, 
    updates: { name: string; semester: string }
  ): Promise<Course> => {
    try {
      console.log('Updating course:', { courseId, updates });
      
      const response = await api.put(`/courses/${courseId}`, {
        name: updates.name,
        semester: updates.semester
      });
      
      console.log('Update course response:', response.data);
      
      // Extract the course object from the response
      const courseData = response.data?.course;
      if (!courseData) {
        throw new Error('Course data not found in the response');
      }
      
      // Map backend snake_case to frontend camelCase
      return {
        id: courseData.id,
        name: courseData.name,
        semester: courseData.semester,
        createdBy: courseData.created_by || courseData.createdBy,
        inviteCode: courseData.invite_code || courseData.inviteCode,
        createdAt: courseData.created_at || courseData.createdAt,
        updatedAt: courseData.updated_at || courseData.updatedAt,
        role: courseData.role
      };
    } catch (error: any) {
      console.error('Error updating course:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
      }
      throw error;
    }
  },
  
  deleteCourse: async (courseId: string): Promise<void> => {
    try {
      console.log('Deleting course with ID:', courseId);
      
      const response = await api.delete(`/courses/${courseId}`);
      
      console.log('Delete course response:', response.data);
      
      // No need to return data for a deletion
      return;
    } catch (error: any) {
      console.error('Error deleting course:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
      }
      throw error;
    }
  },

  // Deadlines related functions
  getDeadlinesByCourse: async (courseId: string): Promise<Deadline[]> => {
    try {
      const response = await api.get(`/deadlines/course/${courseId}`);
      // Extract the deadlines array from the response
      const deadlinesData = response.data?.deadlines || [];
      
      // Map backend snake_case to frontend camelCase
      return deadlinesData.map((deadline: any) => ({
        id: deadline.id,
        courseId: deadline.course_id || deadline.courseId,
        title: deadline.title,
        dueDate: deadline.due_date || deadline.dueDate,
        type: deadline.type,
        notes: deadline.notes, // Changed from description to notes
        createdAt: deadline.created_at || deadline.createdAt,
        updatedAt: deadline.updated_at || deadline.updatedAt
      }));
    } catch (error) {
      console.error(`Error getting deadlines for course ${courseId}:`, error);
      throw error;
    }
  },
  
  cleanExpiredDeadlines: async (courseId: string): Promise<Deadline[]> => {
    try {
      // Filter out expired deadlines on the client side
      const allDeadlines = await courseService.getDeadlinesByCourse(courseId);
      const now = new Date();
      
      const [activeDeadlines, expiredDeadlines] = allDeadlines.reduce(
        (result, deadline) => {
          const dueDate = new Date(deadline.dueDate);
          if (dueDate < now) {
            // Expired deadline
            result[1].push(deadline);
          } else {
            // Active deadline
            result[0].push(deadline);
          }
          return result;
        },
        [[] as Deadline[], [] as Deadline[]]
      );
      
      // If there are expired deadlines, delete them one by one
      console.log(`Found ${expiredDeadlines.length} expired deadlines to delete`);
      
      for (const deadline of expiredDeadlines) {
        try {
          console.log(`Deleting expired deadline: ${deadline.title} (${deadline.id})`);
          await courseService.deleteDeadline(deadline.id);
        } catch (error) {
          console.error(`Failed to delete expired deadline ${deadline.id}:`, error);
          // Continue with the next deadline even if one fails
        }
      }
      
      // Return the active deadlines
      return activeDeadlines;
    } catch (error) {
      console.error(`Error cleaning expired deadlines for course ${courseId}:`, error);
      throw error;
    }
  },

  createDeadline: async (
    courseId: string,
    title: string,
    dueDate: string,
    type: 'assignment' | 'quiz' | 'exam',
    description?: string, // We keep the parameter name as description for backward compatibility
  ): Promise<Deadline> => {
    try {
      // Log the request details
      console.log('Sending createDeadline request with data:', {
        course_id: courseId,
        title,
        due_date: dueDate,
        type,
        notes: description, // Send as notes to match backend schema
      });
      
      // Convert camelCase to snake_case for backend
      const response = await api.post('/deadlines', {
        course_id: courseId,
        title,
        due_date: dueDate,
        type,
        notes: description, // Changed from description to notes to match DB schema
      });
      
      console.log('Create deadline response:', response.data);
      
      // Extract the deadline object from the response
      const deadlineData = response.data?.deadline;
      if (!deadlineData) {
        console.error('No deadline data in response:', response.data);
        throw new Error('Deadline data not found in the response');
      }
      
      // Map backend snake_case to frontend camelCase
      return {
        id: deadlineData.id,
        courseId: deadlineData.course_id || deadlineData.courseId,
        title: deadlineData.title,
        dueDate: deadlineData.due_date || deadlineData.dueDate,
        type: deadlineData.type,
        notes: deadlineData.notes, // Changed from description to notes
        createdAt: deadlineData.created_at || deadlineData.createdAt,
        updatedAt: deadlineData.updated_at || deadlineData.updatedAt
      };
    } catch (error: any) {
      console.error('Error creating deadline:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      } else if (error.request) {
        console.error('Error request:', error.request);
      }
      throw error;
    }
  },
  
  updateDeadline: async (
    deadlineId: string,
    updates: {
      title?: string;
      notes?: string;
      dueDate?: string;
      type?: 'assignment' | 'quiz' | 'exam';
    }
  ): Promise<Deadline> => {
    try {
      // Convert camelCase to snake_case for backend
      const requestData: any = {};
      if (updates.title !== undefined) requestData.title = updates.title;
      if (updates.notes !== undefined) requestData.notes = updates.notes;
      if (updates.dueDate !== undefined) requestData.due_date = updates.dueDate;
      if (updates.type !== undefined) requestData.type = updates.type;
      
      console.log('Sending updateDeadline request:', requestData);
      
      const response = await api.put(`/deadlines/${deadlineId}`, requestData);
      
      console.log('Update deadline response:', response.data);
      
      // Extract the deadline object from the response
      const deadlineData = response.data?.deadline;
      if (!deadlineData) {
        console.error('No deadline data in response:', response.data);
        throw new Error('Deadline data not found in the response');
      }
      
      // Map backend snake_case to frontend camelCase
      return {
        id: deadlineData.id,
        courseId: deadlineData.course_id || deadlineData.courseId,
        title: deadlineData.title,
        dueDate: deadlineData.due_date || deadlineData.dueDate,
        type: deadlineData.type,
        notes: deadlineData.notes,
        createdAt: deadlineData.created_at || deadlineData.createdAt,
        updatedAt: deadlineData.updated_at || deadlineData.updatedAt
      };
    } catch (error: any) {
      console.error('Error updating deadline:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
      }
      throw error;
    }
  },
  
  deleteDeadline: async (deadlineId: string): Promise<void> => {
    try {
      console.log('Sending deleteDeadline request for ID:', deadlineId);
      
      const response = await api.delete(`/deadlines/${deadlineId}`);
      
      console.log('Delete deadline response:', response.data);
      
      // No need to return data for a deletion
      return;
    } catch (error: any) {
      console.error('Error deleting deadline:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
      }
      throw error;
    }
  },

  // Notes related functions
  getNotesByCourse: async (courseId: string): Promise<Note[]> => {
    try {
      // Use the correct endpoint format
      const response = await api.get(`/notes/course/${courseId}`);
      // Extract the notes array from the response
      const notesData = response.data?.notes || [];
      
      // Map backend snake_case to frontend camelCase
      return notesData.map((note: any) => ({
        id: note.id,
        courseId: note.course_id || note.courseId,
        title: note.title,
        fileUrl: note.file_url || note.fileUrl,
        uploadedBy: note.uploaded_by || note.uploadedBy,
        uploadedByName: note.users?.name,
        createdAt: note.created_at || note.uploaded_at || note.createdAt,
        updatedAt: note.updated_at || note.updatedAt
      }));
    } catch (error) {
      console.error(`Error getting notes for course ${courseId}:`, error);
      throw error;
    }
  },

  uploadNote: async (
    courseId: string,
    title: string,
    file: any // This would be a DocumentPickerAsset object from expo-document-picker
  ): Promise<Note> => {
    try {
      console.log('Preparing file upload...', {
        courseId,
        title,
        file: {
          uri: file.uri,
          name: file.name,
          type: file.mimeType,
          size: file.size
        }
      });
      
      // Create a form data object for the file upload
      const formData = new FormData();
      
      // Use snake_case for form data keys - match exactly what backend expects
      formData.append('course_id', courseId);
      formData.append('title', title);
      
      // For React Native, we need to properly format the file object
      // to be compatible with multer on the backend
      const fileToUpload = {
        uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream'
      };
      console.log('File to upload:', fileToUpload);
      
      // The 'file' key must match the field name expected by multer
      formData.append('file', fileToUpload as any);
      
      console.log('Sending file upload request...');

      try {
        const response = await api.post('/notes', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Accept': 'application/json',
          },
          transformRequest: (data, headers) => {
            // Override axios's automatic transformation
            return formData;
          },
          timeout: 60000, // Increase timeout for large files (60 seconds)
        });
        
        console.log('Upload response:', response.data);
        
        // Extract the note object from the response
        const noteData = response.data?.note;
        if (!noteData) {
          throw new Error('Note data not found in the response');
        }
        
        console.log('Upload successful, received note data:', noteData);
        
        // Map backend snake_case to frontend camelCase
        return {
          id: noteData.id,
          courseId: noteData.course_id || noteData.courseId,
          title: noteData.title,
          fileUrl: noteData.file_url || noteData.fileUrl,
          uploadedBy: noteData.uploaded_by || noteData.uploadedBy,
          createdAt: noteData.created_at || noteData.createdAt,
          updatedAt: noteData.updated_at || noteData.updatedAt
        };
      } catch (error: any) {
        console.error('Error during API call:', error.message);
        if (error.response) {
          console.error('Error response data:', error.response.data);
          console.error('Error response status:', error.response.status);
          console.error('Error response headers:', error.response.headers);
        } else if (error.request) {
          console.error('Error request:', error.request);
        }
        throw error;
      }
    } catch (error) {
      console.error('Error uploading note:', error);
      throw error;
    }
  },
  
  updateNoteTitle: async (noteId: string, title: string): Promise<Note> => {
    try {
      console.log('Updating note title:', { noteId, title });
      
      const response = await api.put(`/notes/${noteId}`, {
        title: title
      });
      
      console.log('Update note title response:', response.data);
      
      // Extract the note object from the response
      const noteData = response.data?.note;
      if (!noteData) {
        throw new Error('Note data not found in the response');
      }
      
      // Map backend snake_case to frontend camelCase
      return {
        id: noteData.id,
        courseId: noteData.course_id || noteData.courseId,
        title: noteData.title,
        fileUrl: noteData.file_url || noteData.fileUrl,
        uploadedBy: noteData.uploaded_by || noteData.uploadedBy,
        uploadedByName: noteData.users?.name,
        createdAt: noteData.created_at || noteData.uploaded_at || noteData.createdAt,
        updatedAt: noteData.updated_at || noteData.updatedAt
      };
    } catch (error) {
      console.error(`Error updating note title for note ${noteId}:`, error);
      throw error;
    }
  },
  
  deleteNote: async (noteId: string): Promise<void> => {
    try {
      console.log('Preparing to delete note with ID:', noteId);
      
      // First, get the note details to log the file URL
      let fileUrl = '';
      let noteTitle = '';
      
      try {
        // Make a GET request to get note details before deletion
        const response = await api.get(`/notes/${noteId}`);
        const noteData = response.data?.note;
        
        if (noteData) {
          fileUrl = noteData.file_url || '';
          noteTitle = noteData.title || '';
          console.log('Note details before deletion:', {
            id: noteId,
            title: noteTitle,
            fileUrl: fileUrl
          });
          
          // Extract and log key parts of the URL to help with debugging
          if (fileUrl) {
            try {
              const url = new URL(fileUrl);
              console.log('URL components:', {
                protocol: url.protocol,
                host: url.host,
                pathname: url.pathname,
                search: url.search
              });
              
              // Extract potential storage path
              const pathParts = url.pathname.split('/');
              console.log('Path parts:', pathParts);
              
              // Try to identify the bucket and path
              const notesIndex = pathParts.findIndex(part => 
                part === 'notes' || part === 'object' || part === 'storage');
              
              if (notesIndex !== -1 && notesIndex < pathParts.length - 1) {
                const storagePath = pathParts.slice(notesIndex + 1).join('/');
                console.log('Potential storage path:', storagePath);
              }
            } catch (urlError) {
              console.error('Error parsing file URL:', urlError);
            }
          }
        }
      } catch (fetchError) {
        console.warn('Could not fetch note details before deletion:', fetchError);
      }
      
      // Proceed with deletion
      console.log(`Sending DELETE request to /notes/${noteId}`);
      const response = await api.delete(`/notes/${noteId}`);
      
      console.log('Delete note response:', response.data);
      
      if (response.data.fileDeleted === false) {
        console.warn('Note record was deleted but the file may still exist in storage:', fileUrl);
      } else if (response.data.fileDeleted === true) {
        console.log('Note and associated file were both successfully deleted');
      }
      
      return;
    } catch (error: any) {
      console.error(`Error deleting note ${noteId}:`, error);
      
      // Enhanced error logging
      if (error.response) {
        console.error('Error response status:', error.response.status);
        console.error('Error response data:', error.response.data);
      } else if (error.request) {
        console.error('No response received for delete request:', error.request);
      }
      
      throw error;
    }
  },

  searchNotes: async (courseId: string, query: string): Promise<Note[]> => {
    try {
      // Currently there's no search endpoint, so we get all notes and filter on the client
      const allNotes = await courseService.getNotesByCourse(courseId);
      
      // Simple client-side search filtering
      const lowercaseQuery = query.toLowerCase();
      return allNotes.filter(note => 
        note.title.toLowerCase().includes(lowercaseQuery)
      );
    } catch (error) {
      console.error(`Error searching notes for course ${courseId}:`, error);
      throw error;
    }
  },
};
