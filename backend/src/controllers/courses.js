import { supabase } from "../config/supabase.js";
import Course from "../models/Course.js";


const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const createCourse = async (req, res, next) => {
  try {
    const { name, semester } = req.body;
    const created_by = req.user.id;

    
    let invite_code;
    let isUnique = false;
    let attempts = 0;
    
    while (!isUnique && attempts < 10) {
      invite_code = generateInviteCode();
      const existingCourse = await Course.findByInviteCode(invite_code);
      if (!existingCourse) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({ error: 'Failed to generate unique invite code' });
    }

    
    const course = await Course.create({
      name,
      semester,
      invite_code,
      created_by,
      created_at: new Date().toISOString()
    });

    
    await Course.addMember(course.id, created_by, 'admin');

    res.status(201).json({
      message: 'Course created successfully',
      course: {
        id: course.id,
        name: course.name,
        semester: course.semester,
        invite_code: course.invite_code,
        created_by: course.created_by,
        created_at: course.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

export const joinCourse = async (req, res, next) => {
  try {
    const { invite_code } = req.body;
    const user_id = req.user.id;

    
    const course = await Course.findByInviteCode(invite_code);
    if (!course) {
      return res.status(404).json({ error: 'Invalid invite code' });
    }

    
    const isMember = await Course.isMember(course.id, user_id);
    if (isMember) {
      return res.status(409).json({ error: 'You are already a member of this course' });
    }

    
    const membership = await Course.addMember(course.id, user_id, 'student');

    res.json({
      message: 'Successfully joined course',
      course: {
        id: course.id,
        name: course.name,
        semester: course.semester
      },
      membership: {
        role: membership.role,
        joined_at: membership.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUserCourses = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const courses = await Course.getUserCourses(userId);

    const formattedCourses = courses.map(membership => ({
      id: membership.courses.id,
      name: membership.courses.name,
      semester: membership.courses.semester,
      invite_code: membership.courses.invite_code,
      role: membership.role,
      joined_at: membership.created_at
    }));

    res.json({
      courses: formattedCourses
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseDetails = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    
    const isMember = await Course.isMember(courseId, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    
    const { data: members, error } = await supabase
      .from('course_members')
      .select(`
        role,
        created_at,
        users (
          id,
          name,
          email
        )
      `)
      .eq('course_id', courseId);

    if (error) throw error;

    res.json({
      course: {
        id: course.id,
        name: course.name,
        semester: course.semester,
        invite_code: course.invite_code,
        created_at: course.created_at
      },
      members: members.map(member => ({
        id: member.users.id,
        name: member.users.name,
        email: member.users.email,
        role: member.role,
        joined_at: member.created_at
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { name, semester } = req.body;
    const userId = req.user.id;

    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    
    if (course.created_by !== userId) {
      return res.status(403).json({ 
        error: 'Access denied. Only the course creator can update this course' 
      });
    }

    
    const { data, error: updateError } = await supabase
      .from('courses')
      .update({ name, semester, updated_at: new Date().toISOString() })
      .eq('id', courseId)
      .select();

    if (updateError) throw updateError;

    res.json({
      message: 'Course updated successfully',
      course: data[0]
    });
  } catch (error) {
    next(error);
  }
};

export const leaveCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    
    const isMember = await Course.isMember(courseId, userId);
    if (!isMember) {
      return res.status(404).json({ error: 'You are not a member of this course' });
    }

    
    const { error } = await supabase
      .from('course_members')
      .delete()
      .eq('course_id', courseId)
      .eq('user_id', userId);

    if (error) throw error;

    res.json({
      message: 'Successfully left the course'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    console.log(`Attempting to delete course ${courseId} by user ${userId}`);

    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    
    if (course.created_by !== userId) {
      return res.status(403).json({ 
        error: 'Access denied. Only the course creator can delete this course' 
      });
    }

    console.log(`User ${userId} is authorized to delete course ${courseId}`);

    
    
    
    
    console.log(`Deleting deadlines for course ${courseId}`);
    const { error: deadlinesError } = await supabase
      .from('deadlines')
      .delete()
      .eq('course_id', courseId);

    if (deadlinesError) {
      console.error('Error deleting course deadlines:', deadlinesError);
      throw deadlinesError;
    }

    
    console.log(`Getting notes for course ${courseId} to delete associated files`);
    const { data: notes, error: notesQueryError } = await supabase
      .from('notes')
      .select('id, file_url')
      .eq('course_id', courseId);

    if (notesQueryError) {
      console.error('Error querying course notes:', notesQueryError);
      throw notesQueryError;
    }

    
    let hasStoragePathColumn = false;
    let hasFilePathColumn = false;
    
    
    if (notes && notes.length > 0) {
      try {
        
        const { data: testStoragePath, error: storagePathError } = await supabase
          .from('notes')
          .select('storage_path')
          .eq('id', notes[0].id)
          .maybeSingle();
        
        hasStoragePathColumn = !storagePathError;
        
        
        const { data: testFilePath, error: filePathError } = await supabase
          .from('notes')
          .select('file_path')
          .eq('id', notes[0].id)
          .maybeSingle();
        
        hasFilePathColumn = !filePathError;
        
        console.log(`Schema check: storage_path column exists: ${hasStoragePathColumn}, file_path column exists: ${hasFilePathColumn}`);
        
        
        for (const note of notes) {
          if (hasStoragePathColumn) {
            const { data: storageData } = await supabase
              .from('notes')
              .select('storage_path, storage_data')
              .eq('id', note.id)
              .maybeSingle();
              
            if (storageData) {
              note.storage_path = storageData.storage_path;
              note.storage_data = storageData.storage_data;
            }
          } else if (hasFilePathColumn) {
            const { data: filePathData } = await supabase
              .from('notes')
              .select('file_path')
              .eq('id', note.id)
              .maybeSingle();
              
            if (filePathData) {
              note.file_path = filePathData.file_path;
            }
          }
        }
      } catch (e) {
        console.error('Error checking schema:', e);
      }
    }

    
    if (notes && notes.length > 0) {
      console.log(`Found ${notes.length} notes with files to delete`);
      
      for (const note of notes) {
        
        if (hasStoragePathColumn && note.storage_path) {
          try {
            console.log(`Deleting file with storage_path: ${note.storage_path}`);
            const { error: storageError } = await supabase.storage
              .from('notes')
              .remove([note.storage_path]);
              
            if (storageError) {
              console.warn(`Warning: Could not delete file for note ${note.id}: ${storageError.message}`);
            }
          } catch (e) {
            console.warn(`Error during file deletion for note ${note.id}:`, e);
          }
        } else if (hasFilePathColumn && note.file_path) {
          try {
            console.log(`Deleting file with file_path: ${note.file_path}`);
            const { error: storageError } = await supabase.storage
              .from('notes')
              .remove([note.file_path]);
              
            if (storageError) {
              console.warn(`Warning: Could not delete file for note ${note.id}: ${storageError.message}`);
            }
          } catch (e) {
            console.warn(`Error during file deletion for note ${note.id}:`, e);
          }
        } else if (note.storage_data) {
          try {
            const storageData = JSON.parse(note.storage_data);
            if (storageData.path && storageData.bucket) {
              console.log(`Deleting file with storage_data path: ${storageData.path}`);
              const { error: storageError } = await supabase.storage
                .from(storageData.bucket)
                .remove([storageData.path]);
                
              if (storageError) {
                console.warn(`Warning: Could not delete file using storage_data for note ${note.id}: ${storageError.message}`);
              }
            }
          } catch (e) {
            console.warn(`Error parsing or using storage_data for note ${note.id}:`, e);
          }
        } else if (note.file_url) {
          
          try {
            
            const urlParts = note.file_url.split('/');
            const fileName = urlParts[urlParts.length - 1];
            
            if (fileName) {
              console.log(`Attempting to delete file by filename: ${fileName} for note ${note.id}`);
              
              
              const { error: storageError } = await supabase.storage
                .from('notes')
                .remove([fileName]);
                
              if (storageError) {
                console.warn(`Warning: Could not delete file by filename for note ${note.id}: ${storageError.message}`);
              } else {
                console.log(`Successfully deleted file by filename for note ${note.id}`);
              }
            }
          } catch (e) {
            console.warn(`Error during fallback file deletion for note ${note.id}:`, e);
          }
        }
      }
    }

    
    console.log(`Deleting notes records for course ${courseId}`);
    const { error: notesError } = await supabase
      .from('notes')
      .delete()
      .eq('course_id', courseId);

    if (notesError) {
      console.error('Error deleting course notes:', notesError);
      throw notesError;
    }

    
    console.log(`Deleting course members for course ${courseId}`);
    const { error: membersError } = await supabase
      .from('course_members')
      .delete()
      .eq('course_id', courseId);

    if (membersError) {
      console.error('Error deleting course members:', membersError);
      throw membersError;
    }

    
    console.log(`Deleting the course ${courseId}`);
    const { error: courseError } = await supabase
      .from('courses')
      .delete()
      .eq('id', courseId);

    if (courseError) {
      console.error('Error deleting course:', courseError);
      throw courseError;
    }

    console.log(`Successfully deleted course ${courseId} and all related data`);
    res.json({
      message: 'Course and all associated data successfully deleted'
    });
  } catch (error) {
    console.error('Error in deleteCourse controller:', error);
    next(error);
  }
};
