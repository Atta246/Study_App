export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}

export interface Course {
  id: string;
  name: string;
  semester: string;
  createdBy?: string;
  created_by?: string; // Backend uses snake_case
  inviteCode?: string;
  invite_code?: string; // Backend uses snake_case
  createdAt?: string;
  created_at?: string; // Backend uses snake_case
  updatedAt?: string;
  updated_at?: string; // Backend uses snake_case
  role?: string; // For courses the user is a member of
  isNewlyCreated?: boolean; // Flag to indicate if the course was just created
  isUserCreator?: boolean; // Flag to indicate if the current user is the creator
}

export interface Deadline {
  id: string;
  courseId: string;
  course_id?: string; // Backend uses snake_case
  title: string;
  notes?: string;
  notes_id?: string; // Backend uses snake_case for notes instead of description
  dueDate: string;
  due_date?: string; // Backend uses snake_case
  type: 'assignment' | 'quiz' | 'exam'; // Removed 'other' as it's not allowed by DB constraint
  createdAt: string;
  created_at?: string; // Backend uses snake_case
  updatedAt: string;
  updated_at?: string; // Backend uses snake_case
}

export interface Note {
  id: string;
  courseId: string;
  course_id?: string; // Backend uses snake_case
  title: string;
  fileUrl: string;
  file_url?: string; // Backend uses snake_case
  uploadedBy: string;
  uploaded_by?: string; // Backend uses snake_case
  uploadedByName?: string;
  uploaded_by_name?: string; // Backend uses snake_case
  createdAt: string;
  created_at?: string; // Backend uses snake_case
  updatedAt: string;
  updated_at?: string; // Backend uses snake_case
}

export interface AuthState {
  isLoading: boolean;
  isSignout: boolean;
  userToken: string | null;
  user: User | null;
}

export type RootStackParamList = {
  Loading: undefined;
  Auth: undefined;
  MainApp: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  Dashboard: undefined;
  CreateJoinCourse: undefined;
  CourseHub: { course: Course };
  Profile: undefined;
  ServerSettings: undefined;
};

export type CourseTabParamList = {
  Overview: { course: Course };
  Deadlines: { course: Course };
  Notes: { course: Course };
};

export type CourseStackParamList = {
  CourseMain: { course: Course };
};
