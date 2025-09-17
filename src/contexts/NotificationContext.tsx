import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Notification as AppNotification, Reminder, NotificationContextType } from '../types'
import db from '../services/database'
import reminderEngine from '../services/reminderEngine'
import notificationService from '../services/notificationService'

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

interface NotificationProviderProps {
  children: ReactNode
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])

  // Load data on mount
  useEffect(() => {
    loadData()
    
    // Initialize smart reminders
    const initializeReminders = async () => {
      try {
        const existingReminders = await db.getAll('reminders')
        if (existingReminders.length === 0) {
          await reminderEngine.createSmartReminders()
          await reminderEngine.createHealthReminders()
          await loadData()
        }
      } catch (error) {
        console.error('Failed to initialize reminders:', error)
      }
    }
    
    initializeReminders()
    
    // Check for pending reminders every minute
    const interval = setInterval(checkPendingReminders, 60000)
    return () => clearInterval(interval)
  }, [])

  const loadData = async () => {
    try {
      const [notificationsData, remindersData] = await Promise.all([
        db.getAll('notifications'),
        db.getAll('reminders')
      ])

      setNotifications(notificationsData.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()))
      setReminders(remindersData)
    } catch (error) {
      console.error('Failed to load notification data:', error)
    }
  }

  const checkPendingReminders = async () => {
    try {
      const pendingReminders = await db.getPendingReminders()
      const now = new Date()

      for (const reminder of pendingReminders) {
        if (reminder.triggerTime <= now) {
          // Create notification
          await addNotification({
            title: reminder.title,
            message: reminder.description || '',
            type: 'info',
            priority: reminder.priority,
            relatedEntityId: reminder.relatedEntityId,
            relatedEntityType: reminder.type,
            isRead: false
          })

          // Update reminder status
          await updateReminder(reminder.id, { status: 'sent' })

          // Show browser notification if supported
          if (notificationService.getPermissionStatus() === 'granted') {
            // Use appropriate notification type
            switch (reminder.type) {
              case 'class':
                notificationService.showClassReminder(
                  reminder.title,
                  'your classroom',
                  15
                )
                break
              case 'assignment':
                notificationService.showAssignmentReminder(
                  reminder.title,
                  'soon'
                )
                break
              case 'exam':
                notificationService.showExamReminder(
                  reminder.title,
                  'soon'
                )
                break
              case 'gym':
                notificationService.showGymReminder()
                break
              case 'sleep':
                notificationService.showSleepReminder()
                break
              default:
                notificationService.showNotification(reminder.title, {
                  body: reminder.description || reminder.customMessage,
                  icon: '/pwa-192x192.png',
                  tag: reminder.id
                })
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to check pending reminders:', error)
    }
  }

  const addNotification = async (notificationData: Omit<AppNotification, 'id' | 'timestamp'>) => {
    const notification: AppNotification = {
      ...notificationData,
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    }

    try {
      await db.add('notifications', notification)
      setNotifications(prev => [notification, ...prev])
    } catch (error) {
      console.error('Failed to add notification:', error)
    }
  }

  const markAsRead = async (id: string) => {
    const existingNotification = notifications.find(n => n.id === id)
    if (!existingNotification) return

    const updatedNotification = { ...existingNotification, isRead: true }

    try {
      await db.update('notifications', updatedNotification)
      setNotifications(prev => prev.map(n => n.id === id ? updatedNotification : n))
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const dismissNotification = async (id: string) => {
    try {
      await db.delete('notifications', id)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (error) {
      console.error('Failed to dismiss notification:', error)
    }
  }

  const addReminder = async (reminderData: Omit<Reminder, 'id' | 'createdAt'>) => {
    const reminder: Reminder = {
      ...reminderData,
      id: `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    }

    try {
      await db.add('reminders', reminder)
      setReminders(prev => [...prev, reminder])
    } catch (error) {
      console.error('Failed to add reminder:', error)
    }
  }

  const updateReminder = async (id: string, updates: Partial<Reminder>) => {
    const existingReminder = reminders.find(r => r.id === id)
    if (!existingReminder) return

    const updatedReminder = { ...existingReminder, ...updates }

    try {
      await db.update('reminders', updatedReminder)
      setReminders(prev => prev.map(r => r.id === id ? updatedReminder : r))
    } catch (error) {
      console.error('Failed to update reminder:', error)
    }
  }

  const deleteReminder = async (id: string) => {
    try {
      await db.delete('reminders', id)
      setReminders(prev => prev.filter(r => r.id !== id))
    } catch (error) {
      console.error('Failed to delete reminder:', error)
    }
  }

  // Request notification permission on first load
  useEffect(() => {
    notificationService.requestPermission()
  }, [])

  const value: NotificationContextType = {
    notifications,
    reminders,
    addNotification,
    markAsRead,
    dismissNotification,
    addReminder,
    updateReminder,
    deleteReminder
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}