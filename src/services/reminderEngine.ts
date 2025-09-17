import { Reminder, Assignment, Exam, ClassSchedule, Subject } from '../types'
import db from './database'
import { addDays, addMinutes, setHours, setMinutes, format, isToday, isTomorrow } from 'date-fns'

class ReminderEngine {
  
  // Create automatic reminders for assignments
  async createAssignmentReminders(assignment: Assignment): Promise<void> {
    const reminders: Omit<Reminder, 'id' | 'createdAt'>[] = []
    const dueDate = new Date(assignment.dueDate)
    const now = new Date()

    // 1 week before
    const oneWeekBefore = addDays(dueDate, -7)
    if (oneWeekBefore > now) {
      reminders.push({
        title: `Assignment Due in 1 Week: ${assignment.title}`,
        description: `Start working on "${assignment.title}" - estimated ${assignment.estimatedHours || 4} hours`,
        type: 'assignment',
        triggerTime: setHours(setMinutes(oneWeekBefore, 0), 9), // 9 AM
        priority: 'medium',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: assignment.id,
        customMessage: `Time to plan your work on ${assignment.title}. Break it into smaller tasks!`
      })
    }

    // 3 days before
    const threeDaysBefore = addDays(dueDate, -3)
    if (threeDaysBefore > now) {
      reminders.push({
        title: `Assignment Due Soon: ${assignment.title}`,
        description: `Only 3 days left for "${assignment.title}"`,
        type: 'assignment',
        triggerTime: setHours(setMinutes(threeDaysBefore, 0), 10), // 10 AM
        priority: 'high',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: assignment.id,
        customMessage: `Final push time! Make sure you complete ${assignment.title} soon.`
      })
    }

    // 1 day before
    const oneDayBefore = addDays(dueDate, -1)
    if (oneDayBefore > now) {
      reminders.push({
        title: `Assignment Due Tomorrow: ${assignment.title}`,
        description: `Last chance to complete "${assignment.title}"`,
        type: 'assignment',
        triggerTime: setHours(setMinutes(oneDayBefore, 0), 19), // 7 PM
        priority: 'high',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: assignment.id,
        customMessage: `Assignment due tomorrow! Time for final review and submission.`
      })
    }

    // Save all reminders
    for (const reminder of reminders) {
      const id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('reminders', { ...reminder, id, createdAt: new Date() })
    }
  }

  // Create exam reminders
  async createExamReminders(exam: Exam): Promise<void> {
    const reminders: Omit<Reminder, 'id' | 'createdAt'>[] = []
    const examDate = new Date(exam.date)
    const now = new Date()

    // 1 month before
    const oneMonthBefore = addDays(examDate, -30)
    if (oneMonthBefore > now) {
      reminders.push({
        title: `Exam in 1 Month: ${exam.title}`,
        description: `Start preparing for ${exam.title}`,
        type: 'exam',
        triggerTime: setHours(setMinutes(oneMonthBefore, 0), 9),
        priority: 'low',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: exam.id,
        customMessage: `Begin your exam preparation journey! Create a study schedule.`
      })
    }

    // 2 weeks before
    const twoWeeksBefore = addDays(examDate, -14)
    if (twoWeeksBefore > now) {
      reminders.push({
        title: `Exam in 2 Weeks: ${exam.title}`,
        description: `Intensive study period begins for ${exam.title}`,
        type: 'exam',
        triggerTime: setHours(setMinutes(twoWeeksBefore, 0), 9),
        priority: 'medium',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: exam.id,
        customMessage: `Time to focus! Start intensive preparation for your exam.`
      })
    }

    // 1 week before
    const oneWeekBefore = addDays(examDate, -7)
    if (oneWeekBefore > now) {
      reminders.push({
        title: `Exam Next Week: ${exam.title}`,
        description: `Final week preparation for ${exam.title}`,
        type: 'exam',
        triggerTime: setHours(setMinutes(oneWeekBefore, 0), 8),
        priority: 'high',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: exam.id,
        customMessage: `Final week! Review all topics and practice previous papers.`
      })
    }

    // 1 day before
    const oneDayBefore = addDays(examDate, -1)
    if (oneDayBefore > now) {
      reminders.push({
        title: `Exam Tomorrow: ${exam.title}`,
        description: `Final revision for ${exam.title}`,
        type: 'exam',
        triggerTime: setHours(setMinutes(oneDayBefore, 0), 20), // 8 PM
        priority: 'high',
        isRecurring: false,
        status: 'pending',
        relatedEntityId: exam.id,
        customMessage: `Get good sleep tonight! Quick revision and early rest.`
      })
    }

    // Save all reminders
    for (const reminder of reminders) {
      const id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('reminders', { ...reminder, id, createdAt: new Date() })
    }
  }

  // Create class reminders
  async createClassReminders(classSchedule: ClassSchedule, subject: Subject): Promise<void> {
    const reminders: Omit<Reminder, 'id' | 'createdAt'>[] = []
    
    // Calculate next occurrence of this class
    const nextClassTime = this.getNextClassTime(classSchedule)
    if (!nextClassTime) return

    // 15 minutes before class
    const reminderTime = addMinutes(nextClassTime, -15)
    const now = new Date()

    if (reminderTime > now) {
      reminders.push({
        title: `Class Starting Soon: ${subject.name}`,
        description: `${subject.name} class starts in 15 minutes`,
        type: 'class',
        triggerTime: reminderTime,
        priority: 'medium',
        isRecurring: true,
        recurrencePattern: {
          type: 'weekly',
          interval: 1,
          daysOfWeek: [classSchedule.dayOfWeek]
        },
        status: 'pending',
        relatedEntityId: classSchedule.id,
        customMessage: `${subject.name} class in ${classSchedule.room || 'your classroom'}. Grab your materials!`
      })
    }

    // Save reminders
    for (const reminder of reminders) {
      const id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('reminders', { ...reminder, id, createdAt: new Date() })
    }
  }

  // Create daily routine reminders
  async createDailyReminders(): Promise<void> {
    const now = new Date()
    const tomorrow = addDays(now, 1)
    
    const dailyReminders: Omit<Reminder, 'id' | 'createdAt'>[] = [
      // Morning gym reminder
      {
        title: 'Morning Gym Session',
        description: "Time for your daily workout! Your body needs energy for the busy day ahead.",
        type: 'gym',
        triggerTime: setHours(setMinutes(tomorrow, 30), 6), // 6:30 AM
        priority: 'medium',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Rise and shine! Gym time - your body needs this energy for a busy day"
      },
      
      // Morning routine reminder
      {
        title: 'Morning Preparation',
        description: "Get ready for classes. Quick breakfast and head to campus!",
        type: 'custom',
        triggerTime: setHours(setMinutes(tomorrow, 45), 7), // 7:45 AM
        priority: 'medium',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Classes start at 8 AM. Quick breakfast and head to campus"
      },

      // Lunch reminder
      {
        title: 'Lunch Break',
        description: "Time to recharge! Take a proper lunch break.",
        type: 'meal',
        triggerTime: setHours(setMinutes(tomorrow, 0), 12), // 12:00 PM
        priority: 'low',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Lunch break! Recharge for afternoon classes"
      },

      // Evening study time
      {
        title: 'Study Time',
        description: "Day classes done! Time for personal projects or study sessions.",
        type: 'custom',
        triggerTime: setHours(setMinutes(tomorrow, 0), 18), // 6:00 PM
        priority: 'medium',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Day classes done! Time for personal projects or study sessions"
      },

      // Sleep reminder
      {
        title: 'Sleep Time',
        description: "Optimal sleep time for your 8-6 schedule. Good night!",
        type: 'sleep',
        triggerTime: setHours(setMinutes(tomorrow, 30), 22), // 10:30 PM
        priority: 'high',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Optimal sleep time for your 8-6 schedule. Good night!"
      }
    ]

    // Save daily reminders
    for (const reminder of dailyReminders) {
      const id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('reminders', { ...reminder, id, createdAt: new Date() })
    }
  }

  // Helper method to get next class time
  private getNextClassTime(classSchedule: ClassSchedule): Date | null {
    const now = new Date()
    const currentDay = now.getDay()
    const currentTime = format(now, 'HH:mm')
    
    // Calculate days until next occurrence
    let daysUntilClass = classSchedule.dayOfWeek - currentDay
    if (daysUntilClass < 0 || (daysUntilClass === 0 && currentTime >= classSchedule.startTime)) {
      daysUntilClass += 7 // Next week
    }
    
    const nextClassDate = addDays(now, daysUntilClass)
    const [hours, minutes] = classSchedule.startTime.split(':').map(Number)
    
    return setMinutes(setHours(nextClassDate, hours), minutes)
  }

  // Smart context-aware reminders
  async createSmartReminders(): Promise<void> {
    try {
      // Get assignments and create reminders
      const assignments = await db.getAll('assignments')
      for (const assignment of assignments) {
        if (assignment.status !== 'completed') {
          await this.createAssignmentReminders(assignment)
        }
      }

      // Get exams and create reminders
      const exams = await db.getAll('exams')
      for (const exam of exams) {
        await this.createExamReminders(exam)
      }

      // Create daily routine reminders
      await this.createDailyReminders()

      console.log('Smart reminders created successfully')
    } catch (error) {
      console.error('Failed to create smart reminders:', error)
    }
  }

  // Health and wellness reminders
  async createHealthReminders(): Promise<void> {
    const now = new Date()
    
    const healthReminders: Omit<Reminder, 'id' | 'createdAt'>[] = [
      // Hydration reminder (every 2 hours during day)
      {
        title: 'Stay Hydrated',
        description: 'Drink water! Your brain needs it for optimal performance.',
        type: 'custom',
        triggerTime: setHours(setMinutes(now, 0), 10),
        priority: 'low',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Drink water! Your brain needs it for optimal performance"
      },

      // Posture check
      {
        title: 'Posture Check',
        description: 'Sitting too long? Stand and stretch for 2 minutes.',
        type: 'custom',
        triggerTime: setHours(setMinutes(now, 0), 14),
        priority: 'low',
        isRecurring: true,
        recurrencePattern: {
          type: 'daily',
          interval: 1
        },
        status: 'pending',
        customMessage: "Sitting too long? Stand and stretch for 2 minutes"
      }
    ]

    // Save health reminders
    for (const reminder of healthReminders) {
      const id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('reminders', { ...reminder, id, createdAt: new Date() })
    }
  }
}

export const reminderEngine = new ReminderEngine()
export default reminderEngine