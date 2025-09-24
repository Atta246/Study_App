import { supabase } from "../config/supabase.js";
import Course from "../models/Course.js";

export const createDeadline = async (req, res, next) => {
  try {
    console.log('Create deadline request received:', req.body);
    console.log('User ID:', req.user.id);
    
    const { course_id, title, description, type, due_date } = req.body;
    const created_by = req.user.id;

    
    if (!course_id || !title || !due_date || !type) {
      console.error('Missing required fields:', { course_id, title, due_date, type });
      return res.status(400).json({ error: 'Missing required fields: course_id, title, due_date, and type are required.' });
    }
    
    
    const allowedTypes = ['assignment', 'quiz', 'exam'];
    if (!allowedTypes.includes(type)) {
      console.error('Invalid deadline type:', type);
      return res.status(400).json({ 
        error: `Invalid type value. Must be one of: ${allowedTypes.join(', ')}` 
      });
    }

    
    console.log('Checking course membership for user', created_by, 'in course', course_id);
    const isMember = await Course.isMember(course_id, created_by);
    console.log('Course membership result:', isMember);
    
    if (!isMember) {
      console.error('Access denied: User is not a member of this course');
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    console.log('Creating deadline in database');
    const { data, error } = await supabase
      .from('deadlines')
      .insert([{
        course_id,
        title,
        notes: description, 
        type,
        due_date,
        created_by,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    console.log('Deadline created successfully:', data[0]);
    res.status(201).json({
      message: 'Deadline created successfully',
      deadline: data[0]
    });
  } catch (error) {
    console.error('Error in createDeadline:', error);
    next(error);
  }
};

export const getCourseDeadlines = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    
    const isMember = await Course.isMember(courseId, userId);
    if (!isMember) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    
    const { data, error } = await supabase
      .from('deadlines')
      .select(`
        *,
        users!deadlines_created_by_fkey (
          id,
          name,
          email
        )
      `)
      .eq('course_id', courseId)
      .order('due_date', { ascending: true });

    if (error) throw error;

    res.json({
      deadlines: data
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeadline = async (req, res, next) => {
  try {
    const { deadlineId } = req.params;
    const { title, notes, type, due_date } = req.body; 
    const userId = req.user.id;
    
    
    if (type) {
      const allowedTypes = ['assignment', 'quiz', 'exam'];
      if (!allowedTypes.includes(type)) {
        console.error('Invalid deadline type:', type);
        return res.status(400).json({ 
          error: `Invalid type value. Must be one of: ${allowedTypes.join(', ')}` 
        });
      }
    }

    
    const { data: deadline, error: fetchError } = await supabase
      .from('deadlines')
      .select('*, course_id')
      .eq('id', deadlineId)
      .single();

    if (fetchError) throw fetchError;
    if (!deadline) {
      return res.status(404).json({ error: 'Deadline not found' });
    }

    
    const { data: membership, error: membershipError } = await supabase
      .from('course_members')
      .select('role')
      .eq('course_id', deadline.course_id)
      .eq('user_id', userId)
      .single();

    if (membershipError || !membership) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    if (membership.role !== 'admin' && deadline.created_by !== userId) {
      return res.status(403).json({ error: 'Access denied. You can only edit deadlines you created or be an admin.' });
    }

    
    const { data, error } = await supabase
      .from('deadlines')
      .update({
        title,
        notes, 
        type,
        due_date,
        updated_at: new Date().toISOString()
      })
      .eq('id', deadlineId)
      .select();

    if (error) throw error;

    res.json({
      message: 'Deadline updated successfully',
      deadline: data[0]
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDeadline = async (req, res, next) => {
  try {
    const { deadlineId } = req.params;
    const userId = req.user.id;

    
    const { data: deadline, error: fetchError } = await supabase
      .from('deadlines')
      .select('*, course_id')
      .eq('id', deadlineId)
      .single();

    if (fetchError) throw fetchError;
    if (!deadline) {
      return res.status(404).json({ error: 'Deadline not found' });
    }

    
    const { data: membership, error: membershipError } = await supabase
      .from('course_members')
      .select('role')
      .eq('course_id', deadline.course_id)
      .eq('user_id', userId)
      .single();

    if (membershipError || !membership) {
      return res.status(403).json({ error: 'Access denied. You are not a member of this course.' });
    }

    if (membership.role !== 'admin' && deadline.created_by !== userId) {
      return res.status(403).json({ error: 'Access denied. You can only delete deadlines you created or be an admin.' });
    }

    
    const { error } = await supabase
      .from('deadlines')
      .delete()
      .eq('id', deadlineId);

    if (error) throw error;

    res.json({
      message: 'Deadline deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getUpcomingDeadlines = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = req.query.limit || 10;

    
    const { data: userCourses, error: coursesError } = await supabase
      .from('course_members')
      .select('course_id')
      .eq('user_id', userId);

    if (coursesError) throw coursesError;

    const courseIds = userCourses.map(membership => membership.course_id);

    if (courseIds.length === 0) {
      return res.json({ deadlines: [] });
    }

    
    const { data, error } = await supabase
      .from('deadlines')
      .select(`
        *,
        courses (
          id,
          name,
          semester
        ),
        users!deadlines_created_by_fkey (
          id,
          name,
          email
        )
      `)
      .in('course_id', courseIds)
      .gte('due_date', new Date().toISOString())
      .order('due_date', { ascending: true })
      .limit(limit);

    if (error) throw error;

    res.json({
      deadlines: data
    });
  } catch (error) {
    next(error);
  }
};
