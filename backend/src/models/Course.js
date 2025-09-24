import { supabase } from '../config/supabase.js';

class Course {
  static async create(courseData) {
    const { data, error } = await supabase
      .from('courses')
      .insert([courseData])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async findById(id) {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async findByInviteCode(inviteCode) {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('invite_code', inviteCode)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async getUserCourses(userId) {
    const { data, error } = await supabase
      .from('course_members')
      .select(`
        *,
        courses (*)
      `)
      .eq('user_id', userId);
    
    if (error) throw error;
    return data;
  }

  static async addMember(courseId, userId, role = 'student') {
    const { data, error } = await supabase
      .from('course_members')
      .insert([{
        course_id: courseId,
        user_id: userId,
        role
      }])
      .select();
    
    if (error) throw error;
    return data[0];
  }

  static async isMember(courseId, userId) {
    const { data, error } = await supabase
      .from('course_members')
      .select('*')
      .eq('course_id', courseId)
      .eq('user_id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return !!data;
  }
}

export default Course;
