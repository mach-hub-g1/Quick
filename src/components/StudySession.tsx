import React, { useState, useEffect } from 'react'
import { Play, Pause, Square, RotateCcw, Brain, BookOpen, Clock } from 'lucide-react'
import { useSchedule } from '../contexts/ScheduleContext'
import notificationService from '../services/notificationService'
import db from '../services/database'
import { StudySession as StudySessionType } from '../types'

const StudySession: React.FC = () => {
  const { subjects } = useSchedule()
  const [isActive, setIsActive] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [time, setTime] = useState(25 * 60) // 25 minutes in seconds
  const [sessionType, setSessionType] = useState<'pomodoro' | 'shortBreak' | 'longBreak'>('pomodoro')
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [sessionNotes, setSessionNotes] = useState('')
  const [productivity, setProductivity] = useState<1 | 2 | 3 | 4 | 5>(3)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [todaySessions, setTodaySessions] = useState<StudySessionType[]>([])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && !isPaused && time > 0) {
      interval = setInterval(() => {
        setTime(time => time - 1)
      }, 1000)
    } else if (time === 0) {
      handleSessionComplete()
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, isPaused, time])

  // Load today's sessions on mount
  useEffect(() => {
    loadTodaySessions()
  }, [])

  const loadTodaySessions = async () => {
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      const sessions = await db.getStudySessionsByDateRange(today, tomorrow)
      setTodaySessions(sessions)
      setSessionsCompleted(sessions.filter(s => s.completed).length)
    } catch (error) {
      console.error('Failed to load today\'s sessions:', error)
    }
  }

  const saveStudySession = async () => {
    if (!currentSessionId) return
    
    try {
      const session: StudySessionType = {
        id: currentSessionId,
        subjectId: selectedSubject || undefined,
        title: selectedSubject 
          ? `${subjects.find(s => s.id === selectedSubject)?.name} Study Session`
          : 'Study Session',
        startTime: new Date(Date.now() - (25 * 60 * 1000)), // 25 minutes ago
        endTime: new Date(),
        duration: 25,
        type: 'pomodoro',
        notes: sessionNotes,
        productivity,
        completed: true,
        createdAt: new Date()
      }
      
      await db.add('studySessions', session)
      await loadTodaySessions()
      
      // Reset session data
      setCurrentSessionId(null)
      setSessionNotes('')
      setProductivity(3)
    } catch (error) {
      console.error('Failed to save study session:', error)
    }
  }

  const handleSessionComplete = async () => {
    setIsActive(false)
    setIsPaused(false)
    
    if (sessionType === 'pomodoro') {
      // Save completed pomodoro session
      await saveStudySession()
      
      setSessionsCompleted(prev => prev + 1)
      notificationService.showPomodoroComplete()
      
      // Auto-start break
      if ((sessionsCompleted + 1) % 4 === 0) {
        setSessionType('longBreak')
        setTime(15 * 60) // 15 minutes long break
      } else {
        setSessionType('shortBreak')
        setTime(5 * 60) // 5 minutes short break
      }
    } else {
      setSessionType('pomodoro')
      setTime(25 * 60) // Back to 25 minutes pomodoro
      
      // Show break completion notification
      notificationService.showNotification('Break Complete!', {
        body: 'Break is over! Ready to study?',
        icon: '/pwa-192x192.png'
      })
    }
  }

  const toggleTimer = () => {
    if (!isActive) {
      if (sessionType === 'pomodoro' && !currentSessionId) {
        // Start new session
        setCurrentSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
      }
      setIsActive(true)
      setIsPaused(false)
    } else {
      setIsPaused(!isPaused)
    }
  }

  const stopTimer = () => {
    setIsActive(false)
    setIsPaused(false)
    resetTimer()
  }

  const resetTimer = () => {
    switch (sessionType) {
      case 'pomodoro':
        setTime(25 * 60)
        break
      case 'shortBreak':
        setTime(5 * 60)
        break
      case 'longBreak':
        setTime(15 * 60)
        break
    }
  }

  const switchSessionType = (type: 'pomodoro' | 'shortBreak' | 'longBreak') => {
    setSessionType(type)
    setIsActive(false)
    setIsPaused(false)
    
    switch (type) {
      case 'pomodoro':
        setTime(25 * 60)
        break
      case 'shortBreak':
        setTime(5 * 60)
        break
      case 'longBreak':
        setTime(15 * 60)
        break
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getSessionColor = () => {
    switch (sessionType) {
      case 'pomodoro':
        return 'text-red-600'
      case 'shortBreak':
        return 'text-green-600'
      case 'longBreak':
        return 'text-blue-600'
    }
  }

  const getSessionBg = () => {
    switch (sessionType) {
      case 'pomodoro':
        return 'bg-red-50 border-red-200'
      case 'shortBreak':
        return 'bg-green-50 border-green-200'
      case 'longBreak':
        return 'bg-blue-50 border-blue-200'
    }
  }

  const progress = sessionType === 'pomodoro' 
    ? ((25 * 60 - time) / (25 * 60)) * 100
    : sessionType === 'shortBreak'
    ? ((5 * 60 - time) / (5 * 60)) * 100
    : ((15 * 60 - time) / (15 * 60)) * 100

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Study Session</h1>
            <p className="text-gray-600 mt-1">Focus with the Pomodoro Technique</p>
          </div>
          <div className="flex items-center space-x-2">
            <Brain className="w-6 h-6 text-indigo-600" />
            <span className="text-sm text-gray-600">Sessions: {sessionsCompleted}</span>
          </div>
        </div>
      </div>

      {/* Timer */}
      <div className={`bg-white rounded-lg shadow-sm p-8 border-2 ${getSessionBg()}`}>
        <div className="text-center">
          {/* Session Type Tabs */}
          <div className="flex justify-center space-x-1 mb-8 bg-gray-100 rounded-lg p-1 max-w-md mx-auto">
            <button
              onClick={() => switchSessionType('pomodoro')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sessionType === 'pomodoro'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pomodoro
            </button>
            <button
              onClick={() => switchSessionType('shortBreak')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sessionType === 'shortBreak'
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Short Break
            </button>
            <button
              onClick={() => switchSessionType('longBreak')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                sessionType === 'longBreak'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Long Break
            </button>
          </div>

          {/* Subject Selection for Pomodoro */}
          {sessionType === 'pomodoro' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Subject (Optional)
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full max-w-md mx-auto px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="">Select a subject...</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Circular Progress */}
          <div className="relative mb-8">
            <svg className="w-64 h-64 mx-auto transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                className="text-gray-200"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                className={getSessionColor()}
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>
            {/* Timer display */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className={`text-4xl font-bold ${getSessionColor()}`}>
                  {formatTime(time)}
                </div>
                <div className="text-sm text-gray-600 mt-1 capitalize">
                  {sessionType.replace(/([A-Z])/g, ' $1').trim()}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={toggleTimer}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                sessionType === 'pomodoro'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : sessionType === 'shortBreak'
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {!isActive || isPaused ? (
                <>
                  <Play className="w-5 h-5" />
                  <span>Start</span>
                </>
              ) : (
                <>
                  <Pause className="w-5 h-5" />
                  <span>Pause</span>
                </>
              )}
            </button>
            
            <button
              onClick={stopTimer}
              className="flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold bg-gray-600 hover:bg-gray-700 text-white transition-colors"
            >
              <Square className="w-5 h-5" />
              <span>Stop</span>
            </button>
            
            <button
              onClick={resetTimer}
              className="flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-red-100 rounded-lg p-3">
              <Brain className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Sessions Today</p>
              <p className="text-2xl font-semibold text-gray-900">{sessionsCompleted}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-lg p-3">
              <Play className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Focus Time</p>
              <p className="text-2xl font-semibold text-gray-900">
                {Math.floor((sessionsCompleted * 25) / 60)}h {(sessionsCompleted * 25) % 60}m
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 rounded-lg p-3">
              <RotateCcw className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Current Streak</p>
              <p className="text-2xl font-semibold text-gray-900">{sessionsCompleted}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pomodoro Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
            <div>
              <h3 className="font-medium text-gray-900">Stay Focused</h3>
              <p className="text-sm text-gray-600">Avoid distractions during your pomodoro sessions</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
            <div>
              <h3 className="font-medium text-gray-900">Take Breaks</h3>
              <p className="text-sm text-gray-600">Use break time to rest and recharge</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
            <div>
              <h3 className="font-medium text-gray-900">Track Progress</h3>
              <p className="text-sm text-gray-600">Monitor your daily session completion</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
            <div>
              <h3 className="font-medium text-gray-900">Consistency</h3>
              <p className="text-sm text-gray-600">Regular practice improves focus and productivity</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudySession