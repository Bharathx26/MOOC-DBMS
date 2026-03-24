import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Course {
  id: string;
  name: string;
  faculty: string;
  dept: string;
  duration: string;
  category: string;
  credits: number;
  maxEnroll: number;
  enrolled: number;
  status: 'Active' | 'Inactive' | 'Upcoming';
  desc: string;
}

export interface Student {
  id: string;
  fname: string;
  lname: string;
  age: number;
  gender: string;
  dob: string;
  nationality: string;
  qual: string;
  major: string;
  email: string;
  phone: string;
  emerg: string;
  address: string;
  city: string;
  state: string;
  status: 'Active' | 'Inactive' | 'Pending';
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  progress: number;
  status: 'Active' | 'Pending' | 'Completed';
}

interface AppState {
  courses: Course[];
  students: Student[];
  enrollments: Enrollment[];
  currentUser: Student | null;
  isAdmin: boolean;

  // Auth
  loginStudent: (email: string, name: string, phone: string) => Student | null;
  loginAdmin: (id: string, pw: string) => boolean;
  registerStudent: (student: Student, courseIds: string[]) => void;
  logout: () => void;

  // Course CRUD
  addCourse: (course: Course) => boolean;
  updateCourse: (id: string, course: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  // Student CRUD
  addStudent: (student: Student) => boolean;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // Enrollment CRUD
  addEnrollment: (studentId: string, courseId: string, status?: string) => boolean;
  deleteEnrollment: (id: string) => void;
  updateEnrollmentProgress: (id: string, progress: number) => void;

  // Helpers
  getStudentEnrollments: (studentId: string) => Enrollment[];
  getCourseById: (id: string) => Course | undefined;
  getStudentById: (id: string) => Student | undefined;
}

const defaultCourses: Course[] = [
  { id: 'CS-101', name: 'Data Structures & Algorithms', faculty: 'Dr. Priya Sharma', dept: 'Computer Science', duration: '12 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 50, enrolled: 32, status: 'Active', desc: 'Fundamental data structures and algorithms with Java.' },
  { id: 'DS-201', name: 'Machine Learning Fundamentals', faculty: 'Prof. Arjun Mehta', dept: 'Data Science', duration: '16 Weeks', category: 'Data Science', credits: 4, maxEnroll: 40, enrolled: 28, status: 'Active', desc: 'Introduction to ML algorithms and practical applications.' },
  { id: 'WD-301', name: 'Full Stack Web Development', faculty: 'Ms. Kavya Nair', dept: 'Computer Science', duration: '20 Weeks', category: 'Computer Science', credits: 5, maxEnroll: 35, enrolled: 35, status: 'Active', desc: 'React, Node.js, and database integration.' },
  { id: 'MA-102', name: 'Discrete Mathematics', faculty: 'Dr. Rajesh Kumar', dept: 'Mathematics', duration: '10 Weeks', category: 'Mathematics', credits: 3, maxEnroll: 60, enrolled: 42, status: 'Active', desc: 'Logic, sets, graph theory for CS students.' },
  { id: 'DB-401', name: 'Database Management Systems', faculty: 'Dr. Anitha Reddy', dept: 'Computer Science', duration: '14 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 45, enrolled: 38, status: 'Active', desc: 'Relational databases, SQL, normalization.' },
  { id: 'CN-501', name: 'Computer Networks', faculty: 'Prof. Suresh Iyer', dept: 'Engineering', duration: '12 Weeks', category: 'Engineering', credits: 3, maxEnroll: 50, enrolled: 22, status: 'Upcoming', desc: 'TCP/IP, OSI model, network security basics.' },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      courses: defaultCourses,
      students: [],
      enrollments: [],
      currentUser: null,
      isAdmin: false,

      loginStudent: (email, name, phone) => {
        const cleanPhone = phone.replace(/\s+/g, '');
        const student = get().students.find(s => {
          const fullName = (s.fname + ' ' + s.lname).toLowerCase();
          const sPhone = (s.phone || '').replace(/\s+/g, '');
          return s.email.toLowerCase() === email.toLowerCase() && fullName === name.toLowerCase() && sPhone === cleanPhone;
        });
        if (student) {
          set({ currentUser: student, isAdmin: false });
        }
        return student || null;
      },

      loginAdmin: (id, pw) => {
        if (id === 'ADMIN-001' && pw === 'admin123') {
          set({ isAdmin: true, currentUser: null });
          return true;
        }
        return false;
      },

      registerStudent: (student, courseIds) => {
        set(state => {
          const newEnrollments: Enrollment[] = [];
          const updatedCourses = [...state.courses];
          courseIds.forEach(courseId => {
            const c = updatedCourses.find(x => x.id === courseId);
            if (c && c.enrolled < c.maxEnroll) {
              const enrId = 'ENR-' + (state.enrollments.length + newEnrollments.length + 1).toString().padStart(3, '0');
              newEnrollments.push({ id: enrId, studentId: student.id, courseId, date: new Date().toISOString().split('T')[0], progress: 0, status: 'Active' });
              c.enrolled++;
            }
          });
          return {
            students: [...state.students, student],
            enrollments: [...state.enrollments, ...newEnrollments],
            courses: updatedCourses,
            currentUser: student,
            isAdmin: false,
          };
        });
      },

      logout: () => set({ currentUser: null, isAdmin: false }),

      addCourse: (course) => {
        if (get().courses.find(c => c.id === course.id)) return false;
        set(state => ({ courses: [...state.courses, course] }));
        return true;
      },

      updateCourse: (id, updates) => {
        set(state => ({
          courses: state.courses.map(c => c.id === id ? { ...c, ...updates } : c),
        }));
      },

      deleteCourse: (id) => {
        set(state => ({
          courses: state.courses.filter(c => c.id !== id),
          enrollments: state.enrollments.filter(e => e.courseId !== id),
        }));
      },

      addStudent: (student) => {
        if (get().students.find(s => s.id === student.id)) return false;
        set(state => ({ students: [...state.students, student] }));
        return true;
      },

      updateStudent: (id, updates) => {
        set(state => ({
          students: state.students.map(s => s.id === id ? { ...s, ...updates } : s),
        }));
      },

      deleteStudent: (id) => {
        set(state => ({
          students: state.students.filter(s => s.id !== id),
          enrollments: state.enrollments.filter(e => e.studentId !== id),
        }));
      },

      addEnrollment: (studentId, courseId, status = 'Active') => {
        if (get().enrollments.find(e => e.studentId === studentId && e.courseId === courseId)) return false;
        const c = get().courses.find(x => x.id === courseId);
        if (!c || c.enrolled >= c.maxEnroll) return false;
        set(state => {
          const id = 'ENR-' + (state.enrollments.length + 1).toString().padStart(3, '0');
          return {
            enrollments: [...state.enrollments, { id, studentId, courseId, date: new Date().toISOString().split('T')[0], progress: 0, status: status as Enrollment['status'] }],
            courses: state.courses.map(c2 => c2.id === courseId ? { ...c2, enrolled: c2.enrolled + 1 } : c2),
          };
        });
        return true;
      },

      deleteEnrollment: (id) => {
        const e = get().enrollments.find(en => en.id === id);
        set(state => ({
          enrollments: state.enrollments.filter(en => en.id !== id),
          courses: e ? state.courses.map(c => c.id === e.courseId ? { ...c, enrolled: Math.max(0, c.enrolled - 1) } : c) : state.courses,
        }));
      },

      updateEnrollmentProgress: (id, progress) => {
        set(state => ({
          enrollments: state.enrollments.map(e =>
            e.id === id ? { ...e, progress, status: progress >= 100 ? 'Completed' : e.status } : e
          ),
        }));
      },

      getStudentEnrollments: (studentId) => get().enrollments.filter(e => e.studentId === studentId),
      getCourseById: (id) => get().courses.find(c => c.id === id),
      getStudentById: (id) => get().students.find(s => s.id === id),
    }),
    { name: 'mooc-dbms-store' }
  )
);

// Course visual helpers
export const courseColors: Record<string, string> = {
  'Computer Science': 'linear-gradient(135deg, #1e3a5f, #0f2744)',
  'Data Science': 'linear-gradient(135deg, #1a3a2a, #0f2a1a)',
  'Mathematics': 'linear-gradient(135deg, #2a1a3a, #1a0f2a)',
  'Engineering': 'linear-gradient(135deg, #3a2a1a, #2a1a0f)',
  'Business': 'linear-gradient(135deg, #1a2a3a, #0f1a2a)',
  'Humanities': 'linear-gradient(135deg, #2a1a2a, #1a0f1a)',
  'Science': 'linear-gradient(135deg, #1a3a3a, #0f2a2a)',
};

export const courseEmojis: Record<string, string> = {
  'Computer Science': '💻',
  'Data Science': '📊',
  'Mathematics': '📐',
  'Engineering': '⚙️',
  'Business': '💼',
  'Humanities': '📖',
  'Science': '🔬',
};
