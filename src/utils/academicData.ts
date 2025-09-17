import { Subject, ClassSchedule, Assignment, Exam } from '../types'

// Pre-defined subjects for BTech CSE students
export const defaultSubjects: Subject[] = [
  {
    id: 'mat301',
    name: 'Applied Mathematics - III',
    code: 'MAT 301',
    color: '#3b82f6',
    credits: 4,
    instructor: 'Dr. Math Professor',
    room: 'E-402'
  },
  {
    id: 'cse202',
    name: 'Data Structures Through C++',
    code: 'CSE 202',
    color: '#ef4444',
    credits: 4,
    instructor: 'Prof. DSC++ Teacher',
    room: 'E-402'
  },
  {
    id: 'ece306',
    name: 'Digital Electronics & Logic Design',
    code: 'ECE 306',
    color: '#f59e0b',
    credits: 3,
    instructor: 'Dr. DELD Expert',
    room: 'E-402'
  },
  {
    id: 'bsu343',
    name: 'Behavioural Science - III',
    code: 'BSU 343',
    color: '#10b981',
    credits: 3,
    instructor: 'Prof. BS Teacher',
    room: 'E-402'
  },
  {
    id: 'cse304',
    name: 'Database Management System',
    code: 'CSE 304',
    color: '#8b5cf6',
    credits: 4,
    instructor: 'Dr. DBMS Expert',
    room: 'E-402'
  },
  {
    id: 'cse302',
    name: 'Python Programming',
    code: 'CSE302',
    color: '#06b6d4',
    credits: 3,
    instructor: 'Prof. Python Teacher',
    room: 'E-402'
  },
  {
    id: 'flu344',
    name: 'French - III',
    code: 'FLU 344',
    color: '#ec4899',
    credits: 2,
    instructor: 'Prof. French Teacher',
    room: 'E-402'
  },
  {
    id: 'bcu341',
    name: 'Communication Skills - III',
    code: 'BCU 341',
    color: '#84cc16',
    credits: 2,
    instructor: 'Dr. CS Teacher',
    room: 'E-402'
  },
  {
    id: 'cse_spec',
    name: 'CSE Specialization',
    code: 'CSE SPEC',
    color: '#f97316',
    credits: 3,
    instructor: 'Prof. Spec Teacher',
    room: 'E-402'
  },
  {
    id: 'library',
    name: 'Library/CCA',
    code: 'LIBRARY/CCA',
    color: '#6b7280',
    credits: 1,
    instructor: 'Librarian',
    room: 'Library'
  }
]

// Sample class schedule based on your actual timetable
export const defaultClasses: ClassSchedule[] = [
  // Monday
  { id: 'mon_1', subjectId: 'mat301', dayOfWeek: 1, startTime: '09:15', endTime: '10:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'mon_2', subjectId: 'cse202', dayOfWeek: 1, startTime: '10:15', endTime: '11:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'mon_3', subjectId: 'ece306', dayOfWeek: 1, startTime: '11:15', endTime: '12:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'mon_4', subjectId: 'library', dayOfWeek: 1, startTime: '12:15', endTime: '13:10', room: 'Library', type: 'lecture', isRecurring: true },
  { id: 'mon_5', subjectId: 'bsu343', dayOfWeek: 1, startTime: '14:15', endTime: '15:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'mon_6', subjectId: 'cse_spec', dayOfWeek: 1, startTime: '15:15', endTime: '16:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'mon_7', subjectId: 'library', dayOfWeek: 1, startTime: '16:15', endTime: '17:10', room: 'Library', type: 'lecture', isRecurring: true },
  
  // Tuesday
  { id: 'tue_1', subjectId: 'cse_spec', dayOfWeek: 2, startTime: '09:15', endTime: '10:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'tue_2', subjectId: 'cse202', dayOfWeek: 2, startTime: '10:15', endTime: '12:10', room: 'Lab', type: 'lab', isRecurring: true },
  { id: 'tue_3', subjectId: 'flu344', dayOfWeek: 2, startTime: '11:15', endTime: '12:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'tue_4', subjectId: 'cse304', dayOfWeek: 2, startTime: '14:15', endTime: '15:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'tue_5', subjectId: 'cse202', dayOfWeek: 2, startTime: '15:15', endTime: '16:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'tue_6', subjectId: 'cse302', dayOfWeek: 2, startTime: '16:15', endTime: '17:10', room: 'E-402', type: 'lecture', isRecurring: true },
  
  // Wednesday
  { id: 'wed_1', subjectId: 'ece306', dayOfWeek: 3, startTime: '09:15', endTime: '12:10', room: 'Lab', type: 'lab', isRecurring: true },
  { id: 'wed_2', subjectId: 'cse202', dayOfWeek: 3, startTime: '11:15', endTime: '12:10', room: 'Lab', type: 'lab', isRecurring: true },
  { id: 'wed_3', subjectId: 'bcu341', dayOfWeek: 3, startTime: '14:15', endTime: '15:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'wed_4', subjectId: 'cse_spec', dayOfWeek: 3, startTime: '15:15', endTime: '16:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'wed_5', subjectId: 'cse202', dayOfWeek: 3, startTime: '16:15', endTime: '17:10', room: 'E-402', type: 'lecture', isRecurring: true },
  
  // Thursday
  { id: 'thu_1', subjectId: 'cse_spec', dayOfWeek: 4, startTime: '09:15', endTime: '10:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'thu_2', subjectId: 'cse_spec', dayOfWeek: 4, startTime: '10:15', endTime: '11:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'thu_3', subjectId: 'ece306', dayOfWeek: 4, startTime: '11:15', endTime: '12:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'thu_4', subjectId: 'bcu341', dayOfWeek: 4, startTime: '14:15', endTime: '15:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'thu_5', subjectId: 'cse304', dayOfWeek: 4, startTime: '15:15', endTime: '16:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'thu_6', subjectId: 'cse302', dayOfWeek: 4, startTime: '16:15', endTime: '17:10', room: 'E-402', type: 'lecture', isRecurring: true },
  
  // Friday
  { id: 'fri_1', subjectId: 'mat301', dayOfWeek: 5, startTime: '09:15', endTime: '10:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'fri_2', subjectId: 'cse302', dayOfWeek: 5, startTime: '10:15', endTime: '11:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'fri_3', subjectId: 'ece306', dayOfWeek: 5, startTime: '11:15', endTime: '12:10', room: 'E-402', type: 'lecture', isRecurring: true },
  { id: 'fri_4', subjectId: 'ece306', dayOfWeek: 5, startTime: '14:15', endTime: '15:10', room: 'Lab', type: 'lab', isRecurring: true },
  { id: 'fri_5', subjectId: 'library', dayOfWeek: 5, startTime: '15:15', endTime: '17:10', room: 'Library', type: 'lecture', isRecurring: true }
]

// Sample assignments based on your subjects
export const defaultAssignments: Assignment[] = [
  {
    id: 'assign_001',
    title: 'Database Design Project',
    description: 'Design and implement a university management system database',
    subjectId: 'cse304',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    priority: 'high',
    status: 'pending',
    estimatedHours: 8,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'assign_002',
    title: 'C++ Data Structures Implementation',
    description: 'Implement linked list, stack, and queue in C++',
    subjectId: 'cse202',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    priority: 'critical',
    status: 'in-progress',
    estimatedHours: 6,
    actualHours: 2,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'assign_003',
    title: 'Digital Logic Circuit Design',
    description: 'Design combinational and sequential circuits',
    subjectId: 'ece306',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    priority: 'medium',
    status: 'pending',
    estimatedHours: 5,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'assign_004',
    title: 'Python GUI Application',
    description: 'Create a calculator application using Tkinter',
    subjectId: 'cse302',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    priority: 'high',
    status: 'pending',
    estimatedHours: 4,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'assign_005',
    title: 'Mathematical Problem Solving',
    description: 'Solve differential equations and probability problems',
    subjectId: 'mat301',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    priority: 'medium',
    status: 'pending',
    estimatedHours: 5,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'assign_006',
    title: 'French Conversation Practice',
    description: 'Prepare a 10-minute conversation in French',
    subjectId: 'flu344',
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
    priority: 'low',
    status: 'pending',
    estimatedHours: 3,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

// Sample upcoming exams based on your subjects
export const defaultExams: Exam[] = [
  {
    id: 'exam_001',
    title: 'DBMS Mid-Term Exam',
    subjectId: 'cse304',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
    startTime: '09:00',
    endTime: '12:00',
    location: 'Main Hall',
    type: 'midterm',
    syllabus: ['ER Modeling', 'Relational Model', 'SQL Queries', 'Normalization', 'Transactions'],
    preparationStatus: 'in-progress',
    createdAt: new Date()
  },
  {
    id: 'exam_002',
    title: 'Data Structures C++ Quiz',
    subjectId: 'cse202',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    startTime: '14:00',
    endTime: '15:00',
    location: 'E-402',
    type: 'quiz',
    syllabus: ['Arrays', 'Linked Lists', 'Stacks', 'Queues', 'Trees'],
    preparationStatus: 'not-started',
    createdAt: new Date()
  },
  {
    id: 'exam_003',
    title: 'Applied Mathematics Final Exam',
    subjectId: 'mat301',
    date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 3 weeks from now
    startTime: '09:00',
    endTime: '12:00',
    location: 'Main Hall',
    type: 'final',
    syllabus: ['Differential Equations', 'Linear Algebra', 'Vector Calculus', 'Complex Analysis'],
    preparationStatus: 'not-started',
    createdAt: new Date()
  },
  {
    id: 'exam_004',
    title: 'Digital Electronics Practical',
    subjectId: 'ece306',
    date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
    startTime: '10:00',
    endTime: '13:00',
    location: 'DELD Lab',
    type: 'practical',
    syllabus: ['Logic Gates', 'Combinational Circuits', 'Sequential Circuits', 'Counters'],
    preparationStatus: 'not-started',
    createdAt: new Date()
  },
  {
    id: 'exam_005',
    title: 'Python Programming Project Submission',
    subjectId: 'cse302',
    date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), // 18 days from now
    startTime: '09:00',
    endTime: '17:00',
    location: 'Computer Lab',
    type: 'practical',
    syllabus: ['OOP Concepts', 'File Handling', 'GUI Programming', 'Database Connectivity'],
    preparationStatus: 'not-started',
    createdAt: new Date()
  }
]