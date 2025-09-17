import React, { useState, useEffect } from 'react'
import { Calendar, Clock, BookOpen, Target, Bell, TrendingUp } from 'lucide-react'
import { useSchedule } from '../contexts/ScheduleContext'
import { useNotifications } from '../contexts/NotificationContext'
import { format, isToday, isTomorrow, addDays } from 'date-fns'

const Dashboard: React.FC = () => {
  const { subjects, classes, assignments } = useSchedule()
  const { notifications } = useNotifications()
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Get today's classes
  const todayClasses = classes.filter(c => c.dayOfWeek === new Date().getDay())
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  // Get upcoming assignments (next 7 days)
  const upcomingAssignments = assignments
    .filter(a => a.status !== 'completed' && new Date(a.dueDate) <= addDays(new Date(), 7))
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5)

  // Get unread notifications
  const unreadNotifications = notifications.filter(n => !n.isRead).slice(0, 3)

  // Quick stats
  const stats = {
    totalSubjects: subjects.length,
    todayClasses: todayClasses.length,
    pendingAssignments: assignments.filter(a => a.status === 'pending').length,
    unreadNotifications: unreadNotifications.length
  }

  const getNextClass = () => {
    const now = currentTime
    const currentTimeStr = format(now, 'HH:mm')
    
    return todayClasses.find(c => c.startTime > currentTimeStr) || null
  }

  const nextClass = getNextClass()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Good {getGreeting()}, Student!
            </h1>
            <p className="text-gray-600 mt-1">
              {format(currentTime, 'EEEE, MMMM d, yyyy • h:mm a')}
            </p>
          </div>
          <div className="text-right">
            {nextClass ? (
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-blue-600 font-medium">Next Class</p>
                <p className="text-lg font-semibold text-blue-900">
                  {subjects.find(s => s.id === nextClass.subjectId)?.name || 'Unknown'}
                </p>
                <p className="text-sm text-blue-600">{nextClass.startTime} - {nextClass.endTime}</p>
              </div>
            ) : (
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-sm text-green-600 font-medium">No more classes today!</p>
                <p className="text-lg font-semibold text-green-900">Enjoy your free time</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<BookOpen className="w-6 h-6" />}
          label="Subjects"
          value={stats.totalSubjects}
          color="blue"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6" />}
          label="Today's Classes"
          value={stats.todayClasses}
          color="green"
        />
        <StatCard
          icon={<Target className="w-6 h-6" />}
          label="Pending Tasks"
          value={stats.pendingAssignments}
          color="yellow"
        />
        <StatCard
          icon={<Bell className="w-6 h-6" />}
          label="Notifications"
          value={stats.unreadNotifications}
          color="red"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Today's Schedule</h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          
          {todayClasses.length > 0 ? (
            <div className="space-y-3">
              {todayClasses.map((classItem) => {
                const subject = subjects.find(s => s.id === classItem.subjectId)
                const isCurrentClass = isCurrentTimeInRange(currentTime, classItem.startTime, classItem.endTime)
                
                return (
                  <div
                    key={classItem.id}
                    className={`flex items-center justify-between p-3 rounded-lg border-2 ${
                      isCurrentClass 
                        ? 'border-green-200 bg-green-50' 
                        : 'border-gray-100 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: subject?.color || '#6B7280' }}
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {subject?.name || 'Unknown Subject'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {classItem.room && `Room ${classItem.room} • `}
                          {classItem.type}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {classItem.startTime} - {classItem.endTime}
                      </p>
                      {isCurrentClass && (
                        <p className="text-xs text-green-600 font-medium">In Progress</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No classes scheduled for today</p>
              <p className="text-sm text-gray-400">Perfect time for self-study!</p>
            </div>
          )}
        </div>

        {/* Upcoming Assignments */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Assignments</h2>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          
          {upcomingAssignments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAssignments.map((assignment) => {
                const subject = subjects.find(s => s.id === assignment.subjectId)
                const dueDate = new Date(assignment.dueDate)
                const isOverdue = dueDate < new Date()
                const isDueToday = isToday(dueDate)
                const isDueTomorrow = isTomorrow(dueDate)
                
                return (
                  <div
                    key={assignment.id}
                    className={`p-3 rounded-lg border-l-4 ${
                      isOverdue 
                        ? 'border-red-400 bg-red-50' 
                        : isDueToday 
                        ? 'border-yellow-400 bg-yellow-50'
                        : 'border-blue-400 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{assignment.title}</p>
                        <p className="text-sm text-gray-600">
                          {subject?.name || 'Unknown Subject'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${
                          isOverdue ? 'text-red-600' : isDueToday ? 'text-yellow-600' : 'text-blue-600'
                        }`}>
                          {isOverdue 
                            ? 'Overdue' 
                            : isDueToday 
                            ? 'Due Today' 
                            : isDueTomorrow 
                            ? 'Due Tomorrow'
                            : format(dueDate, 'MMM d')
                          }
                        </p>
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          assignment.priority === 'critical' 
                            ? 'bg-red-100 text-red-800'
                            : assignment.priority === 'high'
                            ? 'bg-orange-100 text-orange-800'
                            : assignment.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {assignment.priority}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No upcoming assignments</p>
              <p className="text-sm text-gray-400">You're all caught up!</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Notifications */}
      {unreadNotifications.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
            <Bell className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {unreadNotifications.map((notification) => (
              <div
                key={notification.id}
                className="flex items-start space-x-3 p-3 rounded-lg bg-blue-50 border border-blue-100"
              >
                <div className="flex-shrink-0">
                  <div className={`w-2 h-2 rounded-full ${
                    notification.priority === 'high' ? 'bg-red-400' : 'bg-blue-400'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{notification.title}</p>
                  <p className="text-sm text-gray-600">{notification.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {format(notification.timestamp, 'h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number
  color: 'blue' | 'green' | 'yellow' | 'red'
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    red: 'bg-red-50 text-red-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center">
        <div className={`rounded-lg p-3 ${colorClasses[color]}`}>
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

// Helper functions
const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

const isCurrentTimeInRange = (currentTime: Date, startTime: string, endTime: string) => {
  const current = format(currentTime, 'HH:mm')
  return current >= startTime && current <= endTime
}

export default Dashboard