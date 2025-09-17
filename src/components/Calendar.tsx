import React, { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Plus, Edit, Trash2, Upload, Clock, Bell } from 'lucide-react'
import { useSchedule } from '../contexts/ScheduleContext'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths } from 'date-fns'
import { Exam, Assignment } from '../types'
import db from '../services/database'

interface CalendarEvent {
  id: string
  title: string
  date: Date
  type: 'exam' | 'assignment' | 'class' | 'custom'
  priority: 'low' | 'medium' | 'high' | 'critical'
  description?: string
  duration?: number
  location?: string
}

const Calendar: React.FC = () => {
  const { subjects, exams, assignments } = useSchedule()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [showTimetableUpload, setShowTimetableUpload] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: new Date(),
    type: 'exam' as 'exam' | 'assignment' | 'class' | 'custom',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    description: '',
    duration: 180,
    location: '',
    subjectId: ''
  })

  useEffect(() => {
    loadCalendarEvents()
  }, [exams, assignments])

  const loadCalendarEvents = () => {
    const events: CalendarEvent[] = []
    
    // Add exams to calendar
    exams.forEach(exam => {
      events.push({
        id: `exam_${exam.id}`,
        title: exam.title,
        date: new Date(exam.date),
        type: 'exam',
        priority: 'critical',
        description: exam.syllabus?.join(', '),
        duration: 180,
        location: exam.location
      })
    })

    // Add assignments to calendar
    assignments.forEach(assignment => {
      if (assignment.status !== 'completed') {
        events.push({
          id: `assignment_${assignment.id}`,
          title: assignment.title,
          date: new Date(assignment.dueDate),
          type: 'assignment',
          priority: assignment.priority,
          description: assignment.description,
          duration: assignment.estimatedHours ? assignment.estimatedHours * 60 : 120
        })
      }
    })

    setCalendarEvents(events)
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const getEventsForDate = (date: Date) => {
    return calendarEvents.filter(event => isSameDay(event.date, date))
  }

  const handleAddEvent = async () => {
    try {
      if (newEvent.type === 'exam') {
        const examData: Omit<Exam, 'id' | 'createdAt'> = {
          title: newEvent.title,
          subjectId: newEvent.subjectId,
          date: newEvent.date,
          startTime: '09:00',
          endTime: '12:00',
          location: newEvent.location,
          type: 'midterm',
          syllabus: newEvent.description.split(',').map(s => s.trim()),
          preparationStatus: 'not-started'
        }
        
        const id = `exam_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        await db.add('exams', { ...examData, id, createdAt: new Date() })
        
      } else if (newEvent.type === 'assignment') {
        const assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'> = {
          title: newEvent.title,
          description: newEvent.description,
          subjectId: newEvent.subjectId,
          dueDate: newEvent.date,
          priority: newEvent.priority,
          status: 'pending',
          estimatedHours: Math.floor(newEvent.duration / 60)
        }
        
        const id = `assignment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        await db.add('assignments', { 
          ...assignmentData, 
          id, 
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }

      // Reset form and close modal
      setNewEvent({
        title: '',
        date: new Date(),
        type: 'exam',
        priority: 'medium',
        description: '',
        duration: 180,
        location: '',
        subjectId: ''
      })
      setShowAddModal(false)
      loadCalendarEvents()
      
    } catch (error) {
      console.error('Failed to add event:', error)
    }
  }

  const handleTimetableUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        // Here you could parse CSV, JSON, or image files
        // For now, we'll show a placeholder
        alert('Timetable upload feature will parse your file and update the schedule automatically!')
      }
      reader.readAsText(file)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'medium': return 'bg-yellow-500'
      case 'low': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'exam': return '📝'
      case 'assignment': return '📚'
      case 'class': return '🏫'
      case 'custom': return '📅'
      default: return '📅'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Academic Calendar</h1>
            <p className="text-gray-600 mt-1">Manage exams, assignments, and important dates</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowTimetableUpload(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Timetable</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event</span>
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={goToPreviousMonth}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
            >
              Today
            </button>
            <button
              onClick={goToNextMonth}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              →
            </button>
          </div>
        </div>

        {/* Calendar Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {monthDays.map(day => {
            const dayEvents = getEventsForDate(day)
            const isCurrentMonth = isSameMonth(day, currentDate)
            const isCurrentDay = isToday(day)
            
            return (
              <div
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`min-h-20 p-2 border cursor-pointer transition-colors ${
                  isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                } ${
                  isCurrentDay ? 'bg-blue-50 border-blue-200' : 'border-gray-200'
                } hover:bg-gray-50`}
              >
                <div className={`text-sm ${
                  isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                } ${
                  isCurrentDay ? 'font-bold text-blue-600' : ''
                }`}>
                  {format(day, 'd')}
                </div>
                
                {/* Events */}
                <div className="mt-1 space-y-1">
                  {dayEvents.slice(0, 2).map(event => (
                    <div
                      key={event.id}
                      className={`text-xs px-1 py-0.5 rounded text-white truncate ${getPriorityColor(event.priority)}`}
                      title={event.title}
                    >
                      {getTypeIcon(event.type)} {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-xs text-gray-500">
                      +{dayEvents.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Events for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </h3>
          
          {getEventsForDate(selectedDate).length > 0 ? (
            <div className="space-y-3">
              {getEventsForDate(selectedDate).map(event => (
                <div key={event.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${getPriorityColor(event.priority)}`} />
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {getTypeIcon(event.type)} {event.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {event.description}
                        {event.location && ` • ${event.location}`}
                        {event.duration && ` • ${Math.floor(event.duration / 60)}h ${event.duration % 60}m`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No events scheduled for this date.</p>
          )}
        </div>
      )}

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Event</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
                <select
                  value={newEvent.type}
                  onChange={(e) => setNewEvent({...newEvent, type: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="exam">Exam</option>
                  <option value="assignment">Assignment</option>
                  <option value="custom">Custom Event</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholder="Event title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={newEvent.subjectId}
                  onChange={(e) => setNewEvent({...newEvent, subjectId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a subject...</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={format(newEvent.date, 'yyyy-MM-dd')}
                  onChange={(e) => setNewEvent({...newEvent, date: new Date(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={newEvent.priority}
                  onChange={(e) => setNewEvent({...newEvent, priority: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Event description or syllabus topics"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input
                  type="text"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  placeholder="Exam hall or location"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEvent}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timetable Upload Modal */}
      {showTimetableUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload New Timetable</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload your timetable (Image, PDF, CSV, or JSON)
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,.csv,.json"
                  onChange={handleTimetableUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="text-sm text-gray-600">
                <p className="mb-2">Supported formats:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Images (JPG, PNG) - Will use OCR to extract schedule</li>
                  <li>PDF files - Will parse text content</li>
                  <li>CSV files - Structured timetable data</li>
                  <li>JSON files - Exported schedule data</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowTimetableUpload(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Calendar