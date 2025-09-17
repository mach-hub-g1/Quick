import React, { useState, useEffect } from 'react'
import { Target, Plus, Check, Trash2, Calendar, TrendingUp } from 'lucide-react'
import { Habit, HabitCompletion } from '../types'
import db from '../services/database'
import { format, isToday, startOfDay } from 'date-fns'

const HabitTracker: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>([])
  const [habitCompletions, setHabitCompletions] = useState<HabitCompletion[]>([])
  
  useEffect(() => {
    loadHabits()
    loadTodayCompletions()
  }, [])
  
  const loadHabits = async () => {
    try {
      const activeHabits = await db.getActiveHabits()
      
      // If no habits exist, create default ones
      if (activeHabits.length === 0) {
        await createDefaultHabits()
        const newHabits = await db.getActiveHabits()
        setHabits(newHabits)
      } else {
        setHabits(activeHabits)
      }
    } catch (error) {
      console.error('Failed to load habits:', error)
    }
  }
  
  const loadTodayCompletions = async () => {
    try {
      const today = new Date()
      const allHabits = await db.getActiveHabits()
      
      const completions: HabitCompletion[] = []
      for (const habit of allHabits) {
        const habitCompletions = await db.getHabitCompletionsByDate(habit.id, today)
        completions.push(...habitCompletions)
      }
      
      setHabitCompletions(completions)
    } catch (error) {
      console.error('Failed to load today\'s completions:', error)
    }
  }
  
  const createDefaultHabits = async () => {
    const defaultHabits: Omit<Habit, 'id'>[] = [
      {
        name: 'Morning Gym Session',
        category: 'fitness',
        targetFrequency: { type: 'weekly', count: 5 },
        streak: 0,
        longestStreak: 0,
        completions: [],
        isActive: true,
        createdAt: new Date()
      },
      {
        name: 'Study 2 Hours Daily',
        category: 'study',
        targetFrequency: { type: 'daily', count: 1 },
        streak: 0,
        longestStreak: 0,
        completions: [],
        isActive: true,
        createdAt: new Date()
      },
      {
        name: 'Read 30 Minutes',
        category: 'personal',
        targetFrequency: { type: 'daily', count: 1 },
        streak: 0,
        longestStreak: 0,
        completions: [],
        isActive: true,
        createdAt: new Date()
      },
      {
        name: 'Drink 8 Glasses Water',
        category: 'health',
        targetFrequency: { type: 'daily', count: 1 },
        streak: 0,
        longestStreak: 0,
        completions: [],
        isActive: true,
        createdAt: new Date()
      }
    ]
    
    for (const habitData of defaultHabits) {
      const id = `habit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      await db.add('habits', { ...habitData, id })
    }
  }

  const isHabitCompletedToday = (habitId: string): boolean => {
    return habitCompletions.some(completion => 
      completion.habitId === habitId && 
      isToday(completion.completedAt)
    )
  }

  const toggleHabit = async (habitId: string) => {
    try {
      const isCompleted = isHabitCompletedToday(habitId)
      
      if (isCompleted) {
        // Remove completion
        const completion = habitCompletions.find(c => 
          c.habitId === habitId && isToday(c.completedAt)
        )
        if (completion) {
          await db.delete('habitCompletions', completion.id)
          setHabitCompletions(prev => prev.filter(c => c.id !== completion.id))
          
          // Update streak
          const habit = habits.find(h => h.id === habitId)
          if (habit) {
            const updatedHabit = { ...habit, streak: Math.max(0, habit.streak - 1) }
            await db.update('habits', updatedHabit)
            setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h))
          }
        }
      } else {
        // Add completion
        const completionId = `completion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const completion: HabitCompletion = {
          id: completionId,
          habitId,
          completedAt: new Date()
        }
        
        await db.add('habitCompletions', completion)
        setHabitCompletions(prev => [...prev, completion])
        
        // Update streak
        const habit = habits.find(h => h.id === habitId)
        if (habit) {
          const newStreak = habit.streak + 1
          const updatedHabit = {
            ...habit,
            streak: newStreak,
            longestStreak: Math.max(habit.longestStreak, newStreak)
          }
          await db.update('habits', updatedHabit)
          setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h))
        }
      }
    } catch (error) {
      console.error('Failed to toggle habit:', error)
    }
  }

  const deleteHabit = async (id: string) => {
    try {
      await db.delete('habits', id)
      setHabits(habits.filter(habit => habit.id !== id))
    } catch (error) {
      console.error('Failed to delete habit:', error)
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'fitness':
        return '🏋️'
      case 'study':
        return '📚'
      case 'health':
        return '💧'
      case 'personal':
        return '📖'
      default:
        return '✨'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'fitness':
        return 'bg-green-100 text-green-800'
      case 'study':
        return 'bg-blue-100 text-blue-800'
      case 'health':
        return 'bg-cyan-100 text-cyan-800'
      case 'personal':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const completedToday = habits.filter(h => isHabitCompletedToday(h.id)).length
  const totalHabits = habits.length
  const averageStreak = totalHabits > 0 ? Math.round(habits.reduce((sum, h) => sum + h.streak, 0) / totalHabits) : 0
  const longestStreak = Math.max(...habits.map(h => h.longestStreak), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Habit Tracker</h1>
            <p className="text-gray-600 mt-1">Build consistency in your daily routines</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Habit</span>
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-lg p-3">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Today</p>
              <p className="text-2xl font-semibold text-gray-900">{completedToday}/{totalHabits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 rounded-lg p-3">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Average Streak</p>
              <p className="text-2xl font-semibold text-gray-900">{averageStreak} days</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-purple-100 rounded-lg p-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Longest Streak</p>
              <p className="text-2xl font-semibold text-gray-900">{longestStreak} days</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-yellow-100 rounded-lg p-3">
              <Calendar className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-semibold text-gray-900">
                {totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Habits List */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Habits</h2>
        
        {habits.length > 0 ? (
          <div className="space-y-3">
            {habits.map((habit) => {
              const isCompletedToday = isHabitCompletedToday(habit.id)
                            
              return (
                <div
                key={habit.id}
                className={`flex items-center justify-between p-4 border-2 rounded-lg transition-all ${
                  isCompletedToday
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isCompletedToday
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300 hover:border-green-500'
                    }`}
                  >
                    {isCompletedToday && <Check className="w-5 h-5" />}
                  </button>
                  
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getCategoryIcon(habit.category)}</span>
                    <div>
                      <h3 className={`font-semibold ${
                        isCompletedToday ? 'text-green-900' : 'text-gray-900'
                      }`}>
                        {habit.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(habit.category)}`}>
                          {habit.category}
                        </span>
                        <span className="text-sm text-gray-600">
                          🔥 {habit.streak} day streak
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {habit.targetFrequency.count}/{habit.targetFrequency.type === 'daily' ? 'day' : 'week'}
                    </p>
                    <p className="text-xs text-gray-500">Target frequency</p>
                  </div>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
                )
              })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No habits yet</h3>
            <p className="text-gray-600 mb-4">Start building positive habits to improve your daily routine</p>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Create Your First Habit
            </button>
          </div>
        )}
      </div>

      {/* Quick Add Suggestions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Suggested Habits for Students</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { name: 'Morning Exercise', category: 'fitness', icon: '🏃‍♂️' },
            { name: 'Review Notes Daily', category: 'study', icon: '📝' },
            { name: 'Meditation', category: 'health', icon: '🧘‍♂️' },
            { name: 'Read for Pleasure', category: 'personal', icon: '📚' },
            { name: 'Proper Sleep Schedule', category: 'health', icon: '😴' },
            { name: 'Organize Study Space', category: 'study', icon: '🗂️' }
          ].map((suggestion, index) => (
            <button
              key={index}
              className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
            >
              <span className="text-2xl">{suggestion.icon}</span>
              <div>
                <p className="font-medium text-gray-900">{suggestion.name}</p>
                <p className={`text-xs font-medium ${getCategoryColor(suggestion.category)}`}>
                  {suggestion.category}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default HabitTracker