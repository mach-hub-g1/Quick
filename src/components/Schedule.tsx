import React, { useState } from 'react'
import { Calendar, Plus, Edit, Trash2 } from 'lucide-react'
import { useSchedule } from '../contexts/ScheduleContext'
import { format, startOfWeek, addDays } from 'date-fns'

const Schedule: React.FC = () => {
  const { subjects, classes, assignments, exams } = useSchedule()
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week')
  const [selectedDate, setSelectedDate] = useState(new Date())

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 }) // Monday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getClassesForDay = (date: Date) => {
    const dayOfWeek = date.getDay()
    return classes
      .filter(c => c.dayOfWeek === dayOfWeek)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  const timeSlots = Array.from({ length: 14 }, (_, i) => {
    const hour = i + 8 // Start from 8 AM
    return `${hour.toString().padStart(2, '0')}:00`
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Schedule</h1>
            <p className="text-gray-600 mt-1">Manage your classes and academic schedule</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'day' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Day
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'week' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Week
              </button>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Class</span>
            </button>
          </div>
        </div>
      </div>

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Week of {format(weekStart, 'MMMM d, yyyy')}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, -7))}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                ←
              </button>
              <button
                onClick={() => setSelectedDate(new Date())}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
              >
                Today
              </button>
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, 7))}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-8 gap-2">
            {/* Time column */}
            <div className="space-y-12">
              <div className="h-8"></div> {/* Header space */}
              {timeSlots.map(time => (
                <div key={time} className="h-12 text-xs text-gray-500 text-right pr-2">
                  {time}
                </div>
              ))}
            </div>

            {/* Day columns */}
            {weekDays.map((day, dayIndex) => {
              const dayClasses = getClassesForDay(day)
              const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
              
              return (
                <div key={dayIndex} className="space-y-2">
                  {/* Day header */}
                  <div className={`text-center p-2 rounded-lg ${
                    isToday ? 'bg-blue-100 text-blue-900' : 'bg-gray-50 text-gray-700'
                  }`}>
                    <div className="text-xs font-medium">{format(day, 'EEE')}</div>
                    <div className={`text-lg font-semibold ${
                      isToday ? 'text-blue-900' : 'text-gray-900'
                    }`}>
                      {format(day, 'd')}
                    </div>
                  </div>

                  {/* Time slots */}
                  <div className="space-y-2 relative">
                    {timeSlots.map(time => (
                      <div key={time} className="h-12 border border-gray-100 rounded relative">
                        {/* Render classes for this time slot */}
                        {dayClasses
                          .filter(classItem => {
                            const [startHour] = classItem.startTime.split(':').map(Number)
                            const slotHour = parseInt(time.split(':')[0])
                            return startHour === slotHour
                          })
                          .map(classItem => {
                            const subject = subjects.find(s => s.id === classItem.subjectId)
                            return (
                              <div
                                key={classItem.id}
                                className="absolute inset-0 p-1 rounded text-xs text-white font-medium overflow-hidden"
                                style={{ backgroundColor: subject?.color || '#6B7280' }}
                              >
                                <div className="font-semibold">{subject?.name}</div>
                                <div className="opacity-90">{classItem.room}</div>
                              </div>
                            )
                          })
                        }
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, -1))}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                ←
              </button>
              <button
                onClick={() => setSelectedDate(new Date())}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
              >
                Today
              </button>
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                →
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {getClassesForDay(selectedDate).map(classItem => {
              const subject = subjects.find(s => s.id === classItem.subjectId)
              return (
                <div
                  key={classItem.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: subject?.color || '#6B7280' }}
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">{subject?.name}</h3>
                      <p className="text-sm text-gray-600">
                        {classItem.startTime} - {classItem.endTime}
                        {classItem.room && ` • Room ${classItem.room}`}
                        {classItem.type && ` • ${classItem.type}`}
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
              )
            })}
          </div>
        </div>
      )}

      {/* Upcoming Assignments */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Assignments</h2>
        <div className="space-y-3">
          {assignments.slice(0, 5).map(assignment => {
            const subject = subjects.find(s => s.id === assignment.subjectId)
            return (
              <div
                key={assignment.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
              >
                <div>
                  <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                  <p className="text-sm text-gray-600">
                    {subject?.name} • Due {format(new Date(assignment.dueDate), 'MMM d, yyyy')}
                  </p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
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
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Schedule