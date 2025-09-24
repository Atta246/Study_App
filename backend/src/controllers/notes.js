import { supabase } from "../config/supabase.js";
import Course from "../models/Course.js";

export const uploadNote = async (req, res, next) => {
  try {
    console.log('Starting note upload processing...');
    console.log('Request body:', req.body);
    console.log('File:', req.file ? {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    } : 'No file found');
    
    const { course_id, title } = req.body;
    const uploaded_by = req.user.id;
    const file = req.file;

    
    if (!course_id) {
      return res.status(400).json({ error: 'Course ID is required' });
    }
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log(`Checking if user ${uploaded_by} is a member of course ${course_id}...`);
    
    const isMember = await Course.isMember(course_id, uploaded_by);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    console.log('User is a member. Uploading file to Supabase storage...');
    
    if (file.size > 50 * 1024 * 1024) {
      return res.status(413).json({ error: 'File size exceeds the 50MB limit' });
    }
    
    
    let filePath;
    let publicUrl;
    let storageData = {};
    
    try {
      
      const timestamp = Date.now();
      const cleanFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      filePath = `${course_id}/${timestamp}-${cleanFileName}`;
      
      console.log(`Uploading file to path: ${filePath}`);
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("notes")
        .upload(filePath, file.buffer, { contentType: file.mimetype });

      if (uploadError) {
        console.error('Supabase storage upload error:', uploadError);
        
        
        if (uploadError.statusCode === 404) {
          return res.status(500).json({ 
            error: 'Storage bucket "notes" not found. Please create it in your Supabase dashboard.',
            details: uploadError.message
          });
        } else if (uploadError.statusCode === 403) {
          return res.status(500).json({ 
            error: 'Insufficient permissions to upload to storage.',
            details: uploadError.message
          });
        }
        
        return res.status(500).json({ 
          error: 'Failed to upload file to storage',
          details: uploadError.message
        });
      }
      
      
      storageData = {
        bucket: "notes",
        path: filePath,
        filename: cleanFileName,
        originalName: file.originalname,
        timestamp: timestamp
      };
      
      console.log('File uploaded successfully. Getting signed URL with 1 year expiry...');
      
      const expirySeconds = 60 * 60 * 24 * 365; 
      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from("notes")
        .createSignedUrl(filePath, expirySeconds);
      
      if (signedUrlError) {
        console.error('Error generating signed URL:', signedUrlError);
        
        console.log('Falling back to public URL...');
        const publicUrlResponse = supabase.storage.from("notes").getPublicUrl(filePath);
        publicUrl = publicUrlResponse.data;
      } else {
        console.log('Signed URL generated successfully with 1 year expiry');
        publicUrl = { publicUrl: signedUrlData.signedUrl };
      }
      
      
      console.log('URL data:', JSON.stringify(publicUrl));
      
      if (!publicUrl || !publicUrl.publicUrl) {
        return res.status(500).json({ error: 'Failed to generate URL for uploaded file' });
      }
      
      
      let fileUrl = publicUrl.publicUrl;
      
      
      console.log('Final URL to be stored:', fileUrl);
    } catch (storageError) {
      console.error('Unexpected error during storage operations:', storageError);
      return res.status(500).json({ 
        error: 'Unexpected error during file upload',
        details: storageError.message
      });
    }
    
    if (!publicUrl || !publicUrl.publicUrl) {
      return res.status(500).json({ error: 'Failed to generate public URL for uploaded file' });
    }

    console.log(`Public URL generated: ${publicUrl.publicUrl}. Saving metadata in database...`);
    
    
    let fileUrl = publicUrl.publicUrl;
    
    
    let hasNewColumns = false;
    try {
      
      console.log('Checking if new columns exist in the schema...');
      const { data: columnsData, error: columnsError } = await supabase
        .from('notes')
        .select('storage_path')
        .limit(1);
        
      if (!columnsError) {
        console.log('New columns appear to exist in the schema');
        hasNewColumns = true;
      } else {
        console.log('Error checking for new columns, assuming they do not exist:', columnsError);
      }
    } catch (schemaError) {
      console.error('Error checking schema, assuming new columns do not exist:', schemaError);
    }
    
    
    let insertData = {
      course_id,
      uploaded_by,
      title,
      file_url: fileUrl,
      file_type: file.mimetype.substring(0, 20), 
      uploaded_at: new Date().toISOString()
    };
    
    
    if (hasNewColumns) {
      console.log('Including new columns in the insert');
      insertData.storage_path = filePath;
      insertData.storage_data = JSON.stringify(storageData);
    } else {
      console.log('Skipping new columns in the insert');
    }
    
    
    const { data, error: dbError } = await supabase
      .from("notes")
      .insert([insertData])
      .select();

    if (dbError) {
      console.error('Database insert error:', dbError);
      return res.status(500).json({ 
        error: 'Failed to save note metadata',
        details: dbError.message
      });
    }

    console.log('Note metadata saved successfully. Returning response...');
    res.status(201).json({
      message: 'Note uploaded successfully',
      note: data[0]
    });
  } catch (error) {
    console.error('Unexpected error in uploadNote controller:', error);
    next(error);
  }
};

export const getNotes = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    
    const isMember = await Course.isMember(courseId, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    const { data, error } = await supabase
      .from("notes")
      .select(`
        *,
        users!notes_uploaded_by_fkey (
          id,
          name,
          email
        )
      `)
      .eq("course_id", courseId)
      .order("uploaded_at", { ascending: false });

    if (error) throw error;

    
    if (data && data.length > 0) {
      const refreshedNotes = await Promise.all(data.map(async (note) => {
        
        if (note.storage_path && note.file_url && (note.file_url.includes('token=') || note.file_url.includes('expires='))) {
          try {
            
            
            
            const expirySeconds = 60 * 60 * 24 * 365; 
            const { data: signedUrlData, error: signedUrlError } = await supabase.storage
              .from("notes")
              .createSignedUrl(note.storage_path, expirySeconds);
            
            if (!signedUrlError && signedUrlData) {
              
              await supabase
                .from("notes")
                .update({ file_url: signedUrlData.signedUrl })
                .eq("id", note.id);
              
              
              return { ...note, file_url: signedUrlData.signedUrl };
            }
          } catch (refreshError) {
            console.error(`Error refreshing URL for note ${note.id}:`, refreshError);
          }
        }
        return note;
      }));
      
      res.json({
        notes: refreshedNotes
      });
    } else {
      res.json({
        notes: data
      });
    }
  } catch (error) {
    next(error);
  }
};

export const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    
    const { data: note, error: noteError } = await supabase
      .from("notes")
      .select(`
        *,
        users!notes_uploaded_by_fkey (
          id,
          name,
          email
        )
      `)
      .eq("id", id)
      .single();

    if (noteError) {
      if (noteError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Note not found' });
      }
      throw noteError;
    }

    
    const isMember = await Course.isMember(note.course_id, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    if (note.storage_path && note.file_url && (note.file_url.includes('token=') || note.file_url.includes('expires='))) {
      try {
        
        const expirySeconds = 60 * 60 * 24 * 365; 
        const { data: signedUrlData, error: signedUrlError } = await supabase.storage
          .from("notes")
          .createSignedUrl(note.storage_path, expirySeconds);
        
        if (!signedUrlError && signedUrlData) {
          
          await supabase
            .from("notes")
            .update({ file_url: signedUrlData.signedUrl })
            .eq("id", note.id);
          
          
          note.file_url = signedUrlData.signedUrl;
        }
      } catch (refreshError) {
        console.error(`Error refreshing URL for note ${note.id}:`, refreshError);
      }
    }

    res.json({
      note
    });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const userId = req.user.id;

    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    
    const { data: noteData, error: noteError } = await supabase
      .from("notes")
      .select("course_id, uploaded_by, storage_path")
      .eq("id", id)
      .single();

    if (noteError) {
      if (noteError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Note not found' });
      }
      throw noteError;
    }

    
    const isMember = await Course.isMember(noteData.course_id, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    const { data: memberData } = await supabase
      .from("course_members")
      .select("role")
      .eq("course_id", noteData.course_id)
      .eq("user_id", userId)
      .single();

    const isUploader = noteData.uploaded_by === userId;
    const isAdminOrInstructor = memberData && (memberData.role === 'admin' || memberData.role === 'instructor');

    if (!isUploader && !isAdminOrInstructor) {
      return res.status(403).json({ error: 'Access denied. You can only update notes you uploaded.' });
    }

    
    const updateData = { 
      title,
      updated_at: new Date().toISOString()
    };

    
    if (noteData.storage_path) {
      try {
        console.log('Regenerating signed URL with 1 year expiry...');
        const expirySeconds = 60 * 60 * 24 * 365; 
        const { data: signedUrlData, error: signedUrlError } = await supabase.storage
          .from("notes")
          .createSignedUrl(noteData.storage_path, expirySeconds);
        
        if (signedUrlError) {
          console.error('Error regenerating signed URL:', signedUrlError);
        } else {
          console.log('New signed URL generated successfully');
          updateData.file_url = signedUrlData.signedUrl;
        }
      } catch (error) {
        console.error('Error updating signed URL:', error);
      }
    }

    
    const { data, error } = await supabase
      .from("notes")
      .update(updateData)
      .eq("id", id)
      .select();

    if (error) throw error;

    res.json({
      message: 'Note updated successfully',
      note: data[0]
    });
  } catch (error) {
    console.error('Error updating note:', error);
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log(`Starting note deletion process for note ID: ${id}`);

    
    
    const { data: noteData, error: noteError } = await supabase
      .from("notes")
      .select("id, course_id, uploaded_by, file_url, title")
      .eq("id", id)
      .single();

    if (noteError) {
      if (noteError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Note not found' });
      }
      throw noteError;
    }

    console.log(`Found note: ${noteData.title} with file URL: ${noteData.file_url}`);
    
    
    let storageData = null;
    let storagePath = null;
    
    try {
      const { data: storageColData, error: storageColError } = await supabase
        .from("notes")
        .select("storage_path, storage_data")
        .eq("id", id)
        .maybeSingle();
        
      if (!storageColError && storageColData) {
        console.log('Found storage columns data:', storageColData);
        storagePath = storageColData.storage_path;
        if (storageColData.storage_data) {
          try {
            storageData = JSON.parse(storageColData.storage_data);
          } catch (e) {
            console.error('Error parsing storage_data JSON:', e);
          }
        }
      } else {
        console.log('Storage columns not available:', storageColError);
      }
    } catch (e) {
      console.log('Error checking for storage columns:', e);
    }

    
    const isMember = await Course.isMember(noteData.course_id, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    const { data: memberData } = await supabase
      .from("course_members")
      .select("role")
      .eq("course_id", noteData.course_id)
      .eq("user_id", userId)
      .single();

    const isUploader = noteData.uploaded_by === userId;
    const isAdminOrInstructor = memberData && (memberData.role === 'admin' || memberData.role === 'instructor');

    if (!isUploader && !isAdminOrInstructor) {
      return res.status(403).json({ error: 'Access denied. You can only delete notes you uploaded.' });
    }

    
    let fileDeleteSuccess = false;

    
    if (storagePath) {
      console.log(`Attempting to delete file using stored path: ${storagePath}`);
      try {
        const { error: deleteError } = await supabase.storage
          .from("notes")
          .remove([storagePath]);
          
        if (deleteError) {
          console.error(`Error deleting file using storage_path:`, deleteError);
        } else {
          console.log(`Successfully deleted file using storage_path`);
          fileDeleteSuccess = true;
        }
      } catch (error) {
        console.error('Error during storage deletion with storage_path:', error);
      }
    }
    
    
    if (!fileDeleteSuccess && storageData) {
      try {
        if (storageData.path && storageData.bucket) {
          console.log(`Attempting to delete file using storage_data path: ${storageData.path} from bucket: ${storageData.bucket}`);
          
          const { error: deleteError } = await supabase.storage
            .from(storageData.bucket)
            .remove([storageData.path]);
            
          if (deleteError) {
            console.error(`Error deleting file using storage_data:`, deleteError);
          } else {
            console.log(`Successfully deleted file using storage_data`);
            fileDeleteSuccess = true;
          }
        }
      } catch (error) {
        console.error('Error parsing or using storage_data:', error);
      }
    }

    
    if (!fileDeleteSuccess && noteData.file_url) {
      console.log(`Attempting to delete file using URL parsing: ${noteData.file_url}`);
      
      
      try {
        
        const fileUrlObj = new URL(noteData.file_url);
        const pathParts = fileUrlObj.pathname.split('/');
        
        
        const notesIndex = pathParts.findIndex(part => part === 'notes' || part === 'object' || part === 'storage');
        
        if (notesIndex !== -1 && notesIndex < pathParts.length - 1) {
          
          const storagePathParts = pathParts.slice(notesIndex + 1);
          const storagePath = storagePathParts.join('/');
          
          console.log(`Extracted storage path from URL: ${storagePath}`);
          
          
          const { error: deleteError } = await supabase.storage
            .from("notes")
            .remove([storagePath]);
            
          if (deleteError) {
            console.error(`Error deleting file using path from URL:`, deleteError);
          } else {
            console.log(`Successfully deleted file using path from URL`);
            fileDeleteSuccess = true;
          }
        }
      } catch (parseError) {
        console.error('Error parsing file URL:', parseError);
      }
    }
    
    
    if (!fileDeleteSuccess) {
      try {
        console.log('Previous deletion attempts failed. Trying to find file in course directory...');
        
        
        const { data: courseFiles, error: listError } = await supabase.storage
          .from("notes")
          .list(noteData.course_id);
          
        if (listError) {
          console.error(`Error listing files in course folder:`, listError);
        } else if (courseFiles && courseFiles.length > 0) {
          console.log(`Found ${courseFiles.length} files in course folder`);
          
          
          let possibleFileNames = [];
          
          
          if (storageData) {
            if (storageData.filename) possibleFileNames.push(storageData.filename);
            if (storageData.originalName) possibleFileNames.push(storageData.originalName);
          }
          
          
          if (storagePath) {
            const pathFilename = storagePath.split('/').pop();
            if (pathFilename) possibleFileNames.push(pathFilename);
          }
          
          
          if (noteData.file_url) {
            try {
              const urlObj = new URL(noteData.file_url);
              const urlFilename = urlObj.pathname.split('/').pop();
              if (urlFilename) {
                
                possibleFileNames.push(urlFilename.split('?')[0]);
              }
            } catch (e) {}
          }
          
          
          if (noteData.title) {
            possibleFileNames.push(noteData.title);
          }
          
          
          possibleFileNames = [...new Set(possibleFileNames)];
          
          console.log('Possible file names to match:', possibleFileNames);
          
          
          for (const file of courseFiles) {
            console.log(`Checking file: ${file.name}`);
            
            
            const isMatch = possibleFileNames.some(name => 
              file.name.includes(name) || 
              name.includes(file.name) ||
              
              file.name.toLowerCase().replace(/[^a-z0-9]/g, '')
                .includes(name.toLowerCase().replace(/[^a-z0-9]/g, ''))
            );
            
            if (isMatch) {
              const filePath = `${noteData.course_id}/${file.name}`;
              console.log(`Found potential match: ${filePath}`);
              
              
              const { error: deleteError } = await supabase.storage
                .from("notes")
                .remove([filePath]);
                
              if (deleteError) {
                console.error(`Error deleting matched file:`, deleteError);
              } else {
                console.log(`Successfully deleted matched file: ${filePath}`);
                fileDeleteSuccess = true;
                break;
              }
            }
          }
        } else {
          console.log(`No files found in course folder ${noteData.course_id}`);
        }
      } catch (listError) {
        console.error('Error during file listing and matching:', listError);
      }
    }

    if (!fileDeleteSuccess) {
      console.warn('Could not delete file from storage. The file may remain orphaned in storage.');
    }

    
    console.log(`Deleting note record from database for ID: ${id}`);
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id);

    if (error) {
      console.error('Error deleting note from database:', error);
      throw error;
    }

    console.log(`Successfully deleted note with ID: ${id} from database`);
    res.json({
      message: 'Note deleted successfully',
      fileDeleted: fileDeleteSuccess
    });
  } catch (error) {
    console.error('Error deleting note:', error);
    next(error);
  }
};
