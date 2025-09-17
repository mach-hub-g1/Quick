import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { 
  User, Subject, ClassSchedule, Assignment, Exam, 
  StudySession, Reminder, Habit, HabitCompletion, Notification 
} from '../types'

// Database schema interface
interface StudyMateDB extends DBSchema {
  users: {
    key: string
    value: User
  }
  subjects: {
    key: string
    value: Subject
    indexes: { 'by-name': string }
  }
  classes: {
    key: string
    value: ClassSchedule
    indexes: { 'by-subject': string, 'by-day': number }
  }
  assignments: {
    key: string
    value: Assignment
    indexes: { 'by-subject': string, 'by-due-date': Date, 'by-status': string }
  }
  exams: {
    key: string
    value: Exam
    indexes: { 'by-subject': string, 'by-date': Date }
  }
  studySessions: {
    key: string
    value: StudySession
    indexes: { 'by-subject': string, 'by-date': Date }
  }
  reminders: {
    key: string
    value: Reminder
    indexes: { 'by-trigger-time': Date, 'by-type': string, 'by-status': string }
  }
  habits: {
    key: string
    value: Habit
    indexes: { 'by-category': string, 'by-active': number }
  }
  habitCompletions: {
    key: string
    value: HabitCompletion
    indexes: { 'by-habit': string, 'by-date': Date }
  }
  notifications: {
    key: string
    value: Notification
    indexes: { 'by-timestamp': Date, 'by-read': number }
  }
}

class DatabaseService {
  private db: IDBPDatabase<StudyMateDB> | null = null

  async initialize(): Promise<void> {
    this.db = await openDB<StudyMateDB>('StudyMateDB', 1, {
      upgrade(db) {
        // Users store
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' })
        }

        // Subjects store
        if (!db.objectStoreNames.contains('subjects')) {
          const subjectsStore = db.createObjectStore('subjects', { keyPath: 'id' })
          subjectsStore.createIndex('by-name', 'name')
        }

        // Classes store
        if (!db.objectStoreNames.contains('classes')) {
          const classesStore = db.createObjectStore('classes', { keyPath: 'id' })
          classesStore.createIndex('by-subject', 'subjectId')
          classesStore.createIndex('by-day', 'dayOfWeek')
        }

        // Assignments store
        if (!db.objectStoreNames.contains('assignments')) {
          const assignmentsStore = db.createObjectStore('assignments', { keyPath: 'id' })
          assignmentsStore.createIndex('by-subject', 'subjectId')
          assignmentsStore.createIndex('by-due-date', 'dueDate')
          assignmentsStore.createIndex('by-status', 'status')
        }

        // Exams store
        if (!db.objectStoreNames.contains('exams')) {
          const examsStore = db.createObjectStore('exams', { keyPath: 'id' })
          examsStore.createIndex('by-subject', 'subjectId')
          examsStore.createIndex('by-date', 'date')
        }

        // Study sessions store
        if (!db.objectStoreNames.contains('studySessions')) {
          const studySessionsStore = db.createObjectStore('studySessions', { keyPath: 'id' })
          studySessionsStore.createIndex('by-subject', 'subjectId')
          studySessionsStore.createIndex('by-date', 'startTime')
        }

        // Reminders store
        if (!db.objectStoreNames.contains('reminders')) {
          const remindersStore = db.createObjectStore('reminders', { keyPath: 'id' })
          remindersStore.createIndex('by-trigger-time', 'triggerTime')
          remindersStore.createIndex('by-type', 'type')
          remindersStore.createIndex('by-status', 'status')
        }

        // Habits store
        if (!db.objectStoreNames.contains('habits')) {
          const habitsStore = db.createObjectStore('habits', { keyPath: 'id' })
          habitsStore.createIndex('by-category', 'category')
          habitsStore.createIndex('by-active', 'isActive')
        }

        // Habit completions store
        if (!db.objectStoreNames.contains('habitCompletions')) {
          const habitCompletionsStore = db.createObjectStore('habitCompletions', { keyPath: 'id' })
          habitCompletionsStore.createIndex('by-habit', 'habitId')
          habitCompletionsStore.createIndex('by-date', 'completedAt')
        }

        // Notifications store
        if (!db.objectStoreNames.contains('notifications')) {
          const notificationsStore = db.createObjectStore('notifications', { keyPath: 'id' })
          notificationsStore.createIndex('by-timestamp', 'timestamp')
          notificationsStore.createIndex('by-read', 'isRead')
        }
      },
    })
  }

  // Generic CRUD operations
  async add<T extends keyof StudyMateDB>(store: T, item: StudyMateDB[T]['value']): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')
    await this.db.add(store as any, item)
  }

  async get<T extends keyof StudyMateDB>(store: T, key: string): Promise<StudyMateDB[T]['value'] | undefined> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.get(store as any, key)
  }

  async getAll<T extends keyof StudyMateDB>(store: T): Promise<StudyMateDB[T]['value'][]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAll(store as any)
  }

  async update<T extends keyof StudyMateDB>(store: T, item: StudyMateDB[T]['value']): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')
    await this.db.put(store as any, item)
  }

  async delete<T extends keyof StudyMateDB>(store: T, key: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')
    await this.db.delete(store as any, key)
  }

  // Specialized query methods
  async getClassesByDay(dayOfWeek: number): Promise<ClassSchedule[]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAllFromIndex('classes', 'by-day', dayOfWeek)
  }

  async getAssignmentsBySubject(subjectId: string): Promise<Assignment[]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAllFromIndex('assignments', 'by-subject', subjectId)
  }

  async getUpcomingAssignments(days: number = 7): Promise<Assignment[]> {
    if (!this.db) throw new Error('Database not initialized')
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + days)
    
    const tx = this.db.transaction('assignments', 'readonly')
    const index = tx.store.index('by-due-date')
    const assignments: Assignment[] = []
    
    for await (const cursor of index.iterate()) {
      if (cursor.value.dueDate <= endDate && cursor.value.status !== 'completed') {
        assignments.push(cursor.value)
      }
    }
    
    return assignments.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
  }

  async getPendingReminders(): Promise<Reminder[]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAllFromIndex('reminders', 'by-status', 'pending')
  }

  async getStudySessionsByDateRange(startDate: Date, endDate: Date): Promise<StudySession[]> {
    if (!this.db) throw new Error('Database not initialized')
    const tx = this.db.transaction('studySessions', 'readonly')
    const index = tx.store.index('by-date')
    const sessions: StudySession[] = []
    
    for await (const cursor of index.iterate()) {
      if (cursor.value.startTime >= startDate && cursor.value.startTime <= endDate) {
        sessions.push(cursor.value)
      }
    }
    
    return sessions
  }

  async getActiveHabits(): Promise<Habit[]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAllFromIndex('habits', 'by-active', 1)
  }

  async getHabitCompletionsByDate(habitId: string, date: Date): Promise<HabitCompletion[]> {
    if (!this.db) throw new Error('Database not initialized')
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const tx = this.db.transaction('habitCompletions', 'readonly')
    const index = tx.store.index('by-habit')
    const completions: HabitCompletion[] = []
    
    for await (const cursor of index.iterate(habitId)) {
      if (cursor.value.completedAt >= startOfDay && cursor.value.completedAt <= endOfDay) {
        completions.push(cursor.value)
      }
    }
    
    return completions
  }

  async getUnreadNotifications(): Promise<Notification[]> {
    if (!this.db) throw new Error('Database not initialized')
    return await this.db.getAllFromIndex('notifications', 'by-read', 0)
  }

  // Utility methods
  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')
    
    const stores = [
      'users', 'subjects', 'classes', 'assignments', 'exams',
      'studySessions', 'reminders', 'habits', 'habitCompletions', 'notifications'
    ] as const
    
    const tx = this.db.transaction(stores, 'readwrite')
    await Promise.all(stores.map(store => tx.objectStore(store).clear()))
  }

  async exportData(): Promise<string> {
    if (!this.db) throw new Error('Database not initialized')
    
    const data: any = {}
    const stores = [
      'users', 'subjects', 'classes', 'assignments', 'exams',
      'studySessions', 'reminders', 'habits', 'habitCompletions', 'notifications'
    ] as const
    
    for (const store of stores) {
      data[store] = await this.getAll(store)
    }
    
    return JSON.stringify(data, null, 2)
  }

  async importData(jsonData: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized')
    
    const data = JSON.parse(jsonData)
    const stores = [
      'users', 'subjects', 'classes', 'assignments', 'exams',
      'studySessions', 'reminders', 'habits', 'habitCompletions', 'notifications'
    ] as const
    
    const tx = this.db.transaction(stores, 'readwrite')
    
    for (const store of stores) {
      if (data[store]) {
        const objectStore = tx.objectStore(store)
        await objectStore.clear()
        for (const item of data[store]) {
          await objectStore.add(item)
        }
      }
    }
  }
}

// Singleton instance
export const db = new DatabaseService()

// Initialize database
export const initializeDatabase = async (): Promise<void> => {
  await db.initialize()
}

export default db