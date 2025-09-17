class NotificationService {
  private isSupported: boolean
  private permission: NotificationPermission = 'default'

  constructor() {
    this.isSupported = 'Notification' in window
    if (this.isSupported) {
      this.permission = Notification.permission
    }
  }

  // Request notification permission
  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported) {
      return 'denied'
    }

    if (this.permission === 'default') {
      this.permission = await Notification.requestPermission()
    }

    return this.permission
  }

  // Show a notification
  showNotification(title: string, options: NotificationOptions = {}): Notification | null {
    if (!this.isSupported || this.permission !== 'granted') {
      console.warn('Notifications not supported or permission denied')
      return null
    }

    const defaultOptions: NotificationOptions = {
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      requireInteraction: false,
      silent: false,
      ...options
    }

    try {
      return new Notification(title, defaultOptions)
    } catch (error) {
      console.error('Failed to show notification:', error)
      return null
    }
  }

  // Show study reminder notification
  showStudyReminder(subject: string, time: string): void {
    this.showNotification('Study Reminder', {
      body: `Time to study ${subject}! Session starts at ${time}`,
      icon: '/pwa-192x192.png',
      tag: 'study-reminder'
    })
  }

  // Show class reminder notification
  showClassReminder(className: string, room: string, minutes: number): void {
    this.showNotification('Class Starting Soon!', {
      body: `${className} starts in ${minutes} minutes in ${room}`,
      icon: '/pwa-192x192.png',
      tag: 'class-reminder',
      requireInteraction: true
    })
  }

  // Show assignment reminder notification
  showAssignmentReminder(assignment: string, dueDate: string): void {
    this.showNotification('Assignment Due Soon!', {
      body: `"${assignment}" is due ${dueDate}`,
      icon: '/pwa-192x192.png',
      tag: 'assignment-reminder',
      requireInteraction: true
    })
  }

  // Show exam reminder notification
  showExamReminder(examName: string, timeLeft: string): void {
    this.showNotification('Exam Alert!', {
      body: `${examName} is ${timeLeft} away. Time to prepare!`,
      icon: '/pwa-192x192.png',
      tag: 'exam-reminder',
      requireInteraction: true
    })
  }

  // Show gym reminder notification
  showGymReminder(): void {
    this.showNotification('Gym Time!', {
      body: "Don't skip your fitness routine. Your body needs this energy!",
      icon: '/pwa-192x192.png',
      tag: 'gym-reminder'
    })
  }

  // Show sleep reminder notification
  showSleepReminder(): void {
    this.showNotification('Sleep Time!', {
      body: 'Optimal sleep time for your 8-6 schedule. Good night!',
      icon: '/pwa-192x192.png',
      tag: 'sleep-reminder',
      requireInteraction: false
    })
  }

  // Show break reminder notification
  showBreakReminder(duration: number): void {
    this.showNotification('Take a Break!', {
      body: `You've been studying for ${duration} minutes. Time for a break!`,
      icon: '/pwa-192x192.png',
      tag: 'break-reminder'
    })
  }

  // Show pomodoro completion notification
  showPomodoroComplete(): void {
    this.showNotification('Pomodoro Complete!', {
      body: 'Great work! Time for a 5-minute break.',
      icon: '/pwa-192x192.png',
      tag: 'pomodoro-complete'
    })
  }

  // Show habit reminder notification
  showHabitReminder(habitName: string): void {
    this.showNotification('Habit Reminder', {
      body: `Don't forget to complete: ${habitName}`,
      icon: '/pwa-192x192.png',
      tag: 'habit-reminder'
    })
  }

  // Show motivational notification
  showMotivationalMessage(message: string): void {
    this.showNotification('StudyMate Motivation', {
      body: message,
      icon: '/pwa-192x192.png',
      tag: 'motivation',
      requireInteraction: false
    })
  }

  // Schedule a notification for later
  scheduleNotification(title: string, body: string, delay: number): number {
    return window.setTimeout(() => {
      this.showNotification(title, { body })
    }, delay)
  }

  // Clear all notifications with a specific tag
  clearNotificationsByTag(tag: string): void {
    // This is limited in browsers, but we can try
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        registration.getNotifications({ tag }).then(notifications => {
          notifications.forEach(notification => notification.close())
        })
      })
    }
  }

  // Get notification permission status
  getPermissionStatus(): NotificationPermission {
    return this.permission
  }

  // Check if notifications are supported
  isNotificationSupported(): boolean {
    return this.isSupported
  }
}

export const notificationService = new NotificationService()
export default notificationService