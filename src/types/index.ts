// Core types for StudyMate Assistant

export interface User {
  id: string
  name: string
  email?: string
  preferences: UserPreferences
  createdAt: Date
  updatedAt: Date
}

export interface UserPreferences {
  timezone: string
  sleepSchedule: {
    bedtime: string // HH:MM format
    wakeTime: string // HH:MM format
  }
  studyPreferences: {
    pomodoroLength: number // minutes
    shortBreak: number // minutes
    longBreak: number // minutes
    sessionsBeforeLongBreak: number
  }
  notifications: {
    enabled: boolean
    preClassMinutes: number
    studyReminders: boolean
    gymReminders: boolean
    sleepReminders: boolean
  }
  academicInfo: {
    course: string // e.g., "BTech CSE"
    semester: number
    subjects: string[]
  }
}

export interface Subject {
  id: string
  name: string
  code?: string
  color: string
  credits?: number
  instructor?: string
  room?: string
}

export interface ClassSchedule {
  id: string
  subjectId: string
  dayOfWeek: number // 0-6, Sunday = 0
  startTime: string // HH:MM format
  endTime: string // HH:MM format
  room?: string
  type: 'lecture' | 'lab' | 'tutorial' | 'exam'
  isRecurring: boolean
}

export interface Assignment {
  id: string
  title: string
  description?: string
  subjectId: string
  dueDate: Date
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'pending' | 'in-progress' | 'completed' | 'overdue'
  estimatedHours?: number
  actualHours?: number
  attachments?: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Exam {
  id: string
  title: string
  subjectId: string
  date: Date
  startTime: string
  endTime: string
  location?: string
  type: 'midterm' | 'final' | 'quiz' | 'practical'
  syllabus?: string[]
  preparationStatus: 'not-started' | 'in-progress' | 'ready'
  createdAt: Date
}

export interface StudySession {
  id: string
  subjectId?: string
  title: string
  startTime: Date
  endTime?: Date
  duration: number // minutes
  type: 'pomodoro' | 'focused' | 'revision' | 'practice'
  notes?: string
  productivity: 1 | 2 | 3 | 4 | 5 // 1 = poor, 5 = excellent
  goals?: string[]
  completed: boolean
  createdAt: Date
}

export interface Reminder {
  id: string
  title: string
  description?: string
  type: 'class' | 'assignment' | 'exam' | 'gym' | 'sleep' | 'meal' | 'custom'
  triggerTime: Date
  priority: 'low' | 'medium' | 'high'
  isRecurring: boolean
  recurrencePattern?: RecurrencePattern
  status: 'pending' | 'sent' | 'dismissed' | 'snoozed'
  relatedEntityId?: string // ID of related assignment, exam, etc.
  customMessage?: string
  createdAt: Date
}

export interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly'
  interval: number // every N days/weeks/months
  daysOfWeek?: number[] // for weekly recurrence
  endDate?: Date
}

export interface Habit {
  id: string
  name: string
  description?: string
  category: 'study' | 'fitness' | 'health' | 'personal'
  targetFrequency: {
    type: 'daily' | 'weekly' | 'monthly'
    count: number // times per period
  }
  streak: number
  longestStreak: number
  completions: HabitCompletion[]
  isActive: boolean
  createdAt: Date
}

export interface HabitCompletion {
  id: string
  habitId: string
  completedAt: Date
  notes?: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  priority: 'low' | 'medium' | 'high'
  timestamp: Date
  isRead: boolean
  actionUrl?: string
  relatedEntityId?: string
  relatedEntityType?: string
}

export interface ProgressStats {
  studyHours: {
    today: number
    week: number
    month: number
  }
  assignments: {
    completed: number
    pending: number
    overdue: number
  }
  habits: {
    completedToday: number
    currentStreaks: number
    longestStreak: number
  }
  productivity: {
    averageRating: number
    sessionsThisWeek: number
  }
}

// Context types
export interface ScheduleContextType {
  subjects: Subject[]
  classes: ClassSchedule[]
  assignments: Assignment[]
  exams: Exam[]
  addSubject: (subject: Omit<Subject, 'id'>) => void
  updateSubject: (id: string, updates: Partial<Subject>) => void
  deleteSubject: (id: string) => void
  addAssignment: (assignment: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateAssignment: (id: string, updates: Partial<Assignment>) => void
  deleteAssignment: (id: string) => void
  addClass: (classSchedule: Omit<ClassSchedule, 'id'>) => void
  updateClass: (id: string, updates: Partial<ClassSchedule>) => void
  deleteClass: (id: string) => void
}

export interface NotificationContextType {
  notifications: Notification[]
  reminders: Reminder[]
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void
  markAsRead: (id: string) => void
  dismissNotification: (id: string) => void
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void
  updateReminder: (id: string, updates: Partial<Reminder>) => void
  deleteReminder: (id: string) => void
}