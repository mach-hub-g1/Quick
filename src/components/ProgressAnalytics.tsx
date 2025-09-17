import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { Calendar, TrendingUp, Clock, Target, BookOpen, Activity } from 'lucide-react'
import { useSchedule } from '../contexts/ScheduleContext'
import db from '../services/database'
import { StudySession, Assignment, Habit, HabitCompletion } from '../types'
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'

interface WeeklyStudyData {
  day: string
  hours: number
  sessions: number
}

interface SubjectProgressData {
  subject: string
  hours: number
  sessions: number
  color: string
}

interface AssignmentStatusData {
  status: string
  count: number
  color: string
}

const ProgressAnalytics: React.FC = () => {
  const { subjects, assignments } = useSchedule()
  const [studySessions, setStudySessions] = useState<StudySession[]>([])
  const [habits, setHabits] = useState<Habit[]>([])
  const [habitCompletions, setHabitCompletions] = useState<HabitCompletion[]>([])
  const [weeklyData, setWeeklyData] = useState<WeeklyStudyData[]>([])
  const [subjectData, setSubjectData] = useState<SubjectProgressData[]>([])
  const [assignmentData, setAssignmentData] = useState<AssignmentStatusData[]>([])

  useEffect(() => {
    loadAnalyticsData()
  }, [subjects])

  const loadAnalyticsData = async () => {
    try {
      // Load study sessions from last 30 days
      const thirtyDaysAgo = subDays(new Date(), 30)
      const sessions = await db.getStudySessionsByDateRange(thirtyDaysAgo, new Date())
      setStudySessions(sessions)

      // Load habits and completions
      const activeHabits = await db.getActiveHabits()
      setHabits(activeHabits)

      const allCompletions: HabitCompletion[] = []
      for (const habit of activeHabits) {
        const completions = await db.getAll('habitCompletions')
        allCompletions.push(...completions.filter(c => c.habitId === habit.id))
      }
      setHabitCompletions(allCompletions)

      // Process data for charts
      processWeeklyData(sessions)
      processSubjectData(sessions)
      processAssignmentData()
    } catch (error) {
      console.error('Failed to load analytics data:', error)
    }
  }

  const processWeeklyData = (sessions: StudySession[]) => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })
    const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })

    const weeklyData: WeeklyStudyData[] = daysOfWeek.map(day => {
      const dayName = format(day, 'EEE')
      const daySessions = sessions.filter(session => 
        format(session.startTime, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
      )
      
      const totalHours = daySessions.reduce((sum, session) => sum + (session.duration / 60), 0)
      
      return {
        day: dayName,
        hours: Math.round(totalHours * 10) / 10,
        sessions: daySessions.length
      }
    })

    setWeeklyData(weeklyData)
  }

  const processSubjectData = (sessions: StudySession[]) => {
    const subjectStats = subjects.map(subject => {
      const subjectSessions = sessions.filter(session => session.subjectId === subject.id)
      const totalHours = subjectSessions.reduce((sum, session) => sum + (session.duration / 60), 0)
      
      return {
        subject: subject.name,
        hours: Math.round(totalHours * 10) / 10,
        sessions: subjectSessions.length,
        color: subject.color
      }
    }).filter(data => data.hours > 0)

    setSubjectData(subjectStats)
  }

  const processAssignmentData = () => {
    const statusCounts = {
      pending: assignments.filter(a => a.status === 'pending').length,
      'in-progress': assignments.filter(a => a.status === 'in-progress').length,
      completed: assignments.filter(a => a.status === 'completed').length,
      overdue: assignments.filter(a => a.status === 'overdue').length
    }

    const assignmentData: AssignmentStatusData[] = [
      { status: 'Completed', count: statusCounts.completed, color: '#22c55e' },
      { status: 'In Progress', count: statusCounts['in-progress'], color: '#3b82f6' },
      { status: 'Pending', count: statusCounts.pending, color: '#f59e0b' },
      { status: 'Overdue', count: statusCounts.overdue, color: '#ef4444' }
    ].filter(data => data.count > 0)

    setAssignmentData(assignmentData)
  }

  // Calculate key metrics
  const totalStudyHours = studySessions.reduce((sum, session) => sum + (session.duration / 60), 0)
  const avgSessionDuration = studySessions.length > 0 
    ? studySessions.reduce((sum, session) => sum + session.duration, 0) / studySessions.length 
    : 0
  const completedAssignments = assignments.filter(a => a.status === 'completed').length
  const totalAssignments = assignments.length
  const completionRate = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0

  // Habit statistics
  const completedHabitsToday = habitCompletions.filter(completion => {
    const today = new Date()
    const completionDate = new Date(completion.completedAt)
    return completionDate.toDateString() === today.toDateString()
  }).length

  const habitCompletionRate = habits.length > 0 ? Math.round((completedHabitsToday / habits.length) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Progress Analytics</h1>
            <p className="text-gray-600 mt-1">Track your academic performance and study patterns</p>
          </div>
          <TrendingUp className="w-6 h-6 text-gray-400" />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 rounded-lg p-3">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Study Hours</p>
              <p className="text-2xl font-semibold text-gray-900">
                {Math.round(totalStudyHours * 10) / 10}h
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-lg p-3">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Assignment Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{completionRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-purple-100 rounded-lg p-3">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Session</p>
              <p className="text-2xl font-semibold text-gray-900">
                {Math.round(avgSessionDuration)}m
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-yellow-100 rounded-lg p-3">
              <Activity className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Habit Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{habitCompletionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Study Hours */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Study Pattern</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="hours" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Subject Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Study Time by Subject</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={subjectData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="hours"
                label={({ subject, hours }) => `${subject}: ${hours}h`}
              >
                {subjectData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Assignment Status */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={assignmentData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="count"
                label={({ status, count }) => `${status}: ${count}`}
              >
                {assignmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Study Sessions Trend */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily Sessions</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="sessions" stroke="#8b5cf6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Detailed Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Subject Performance */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Subject Performance</h3>
            <div className="space-y-2">
              {subjectData.map(subject => (
                <div key={subject.subject} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: subject.color }}
                    />
                    <span className="text-sm text-gray-700">{subject.subject}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {subject.hours}h ({subject.sessions} sessions)
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Habit Progress */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Habit Progress</h3>
            <div className="space-y-2">
              {habits.map(habit => (
                <div key={habit.id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{habit.name}</span>
                  <span className="text-sm font-medium text-gray-900">
                    {habit.streak} day streak
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Achievements */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Recent Achievements</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm text-gray-700">
                  {studySessions.length} study sessions completed
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-sm text-gray-700">
                  {completedAssignments} assignments completed
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                <span className="text-sm text-gray-700">
                  {completedHabitsToday} habits completed today
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressAnalytics