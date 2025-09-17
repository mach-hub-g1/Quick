import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Subject, ClassSchedule, Assignment, Exam, ScheduleContextType } from '../types'
import db from '../services/database'
import { defaultSubjects, defaultClasses, defaultAssignments, defaultExams } from '../utils/academicData'

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined)

export const useSchedule = () => {
  const context = useContext(ScheduleContext)
  if (!context) {
    throw new Error('useSchedule must be used within a ScheduleProvider')
  }
  return context
}

interface ScheduleProviderProps {
  children: ReactNode
}

export const ScheduleProvider: React.FC<ScheduleProviderProps> = ({ children }) => {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [classes, setClasses] = useState<ClassSchedule[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [exams, setExams] = useState<Exam[]>([])

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  // Initialize with sample data if empty
  useEffect(() => {
    const initializeSampleData = async () => {
      try {
        const existingSubjects = await db.getAll('subjects')
        if (existingSubjects.length === 0) {
          // Add default subjects
          for (const subject of defaultSubjects) {
            await db.add('subjects', subject)
          }
          
          // Add default classes
          for (const classItem of defaultClasses) {
            await db.add('classes', classItem)
          }
          
          // Add default assignments
          for (const assignment of defaultAssignments) {
            await db.add('assignments', assignment)
          }
          
          // Add default exams
          for (const exam of defaultExams) {
            await db.add('exams', exam)
          }
          
          // Reload data
          await loadData()
        }
      } catch (error) {
        console.error('Failed to initialize sample data:', error)
      }
    }

    initializeSampleData()
  }, [])

  const loadData = async () => {
    try {
      const [subjectsData, classesData, assignmentsData, examsData] = await Promise.all([
        db.getAll('subjects'),
        db.getAll('classes'),
        db.getAll('assignments'),
        db.getAll('exams')
      ])

      setSubjects(subjectsData)
      setClasses(classesData)
      setAssignments(assignmentsData)
      setExams(examsData)
    } catch (error) {
      console.error('Failed to load schedule data:', error)
    }
  }

  const addSubject = async (subjectData: Omit<Subject, 'id'>) => {
    const subject: Subject = {
      ...subjectData,
      id: `subject_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    try {
      await db.add('subjects', subject)
      setSubjects(prev => [...prev, subject])
    } catch (error) {
      console.error('Failed to add subject:', error)
    }
  }

  const updateSubject = async (id: string, updates: Partial<Subject>) => {
    const existingSubject = subjects.find(s => s.id === id)
    if (!existingSubject) return

    const updatedSubject = { ...existingSubject, ...updates }

    try {
      await db.update('subjects', updatedSubject)
      setSubjects(prev => prev.map(s => s.id === id ? updatedSubject : s))
    } catch (error) {
      console.error('Failed to update subject:', error)
    }
  }

  const deleteSubject = async (id: string) => {
    try {
      await db.delete('subjects', id)
      setSubjects(prev => prev.filter(s => s.id !== id))
      
      // Also delete related classes, assignments, and exams
      setClasses(prev => prev.filter(c => c.subjectId !== id))
      setAssignments(prev => prev.filter(a => a.subjectId !== id))
      setExams(prev => prev.filter(e => e.subjectId !== id))
    } catch (error) {
      console.error('Failed to delete subject:', error)
    }
  }

  const addAssignment = async (assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const assignment: Assignment = {
      ...assignmentData,
      id: `assignment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    try {
      await db.add('assignments', assignment)
      setAssignments(prev => [...prev, assignment])
    } catch (error) {
      console.error('Failed to add assignment:', error)
    }
  }

  const updateAssignment = async (id: string, updates: Partial<Assignment>) => {
    const existingAssignment = assignments.find(a => a.id === id)
    if (!existingAssignment) return

    const updatedAssignment = { 
      ...existingAssignment, 
      ...updates, 
      updatedAt: new Date() 
    }

    try {
      await db.update('assignments', updatedAssignment)
      setAssignments(prev => prev.map(a => a.id === id ? updatedAssignment : a))
    } catch (error) {
      console.error('Failed to update assignment:', error)
    }
  }

  const deleteAssignment = async (id: string) => {
    try {
      await db.delete('assignments', id)
      setAssignments(prev => prev.filter(a => a.id !== id))
    } catch (error) {
      console.error('Failed to delete assignment:', error)
    }
  }

  const addClass = async (classData: Omit<ClassSchedule, 'id'>) => {
    const classSchedule: ClassSchedule = {
      ...classData,
      id: `class_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    try {
      await db.add('classes', classSchedule)
      setClasses(prev => [...prev, classSchedule])
    } catch (error) {
      console.error('Failed to add class:', error)
    }
  }

  const updateClass = async (id: string, updates: Partial<ClassSchedule>) => {
    const existingClass = classes.find(c => c.id === id)
    if (!existingClass) return

    const updatedClass = { ...existingClass, ...updates }

    try {
      await db.update('classes', updatedClass)
      setClasses(prev => prev.map(c => c.id === id ? updatedClass : c))
    } catch (error) {
      console.error('Failed to update class:', error)
    }
  }

  const deleteClass = async (id: string) => {
    try {
      await db.delete('classes', id)
      setClasses(prev => prev.filter(c => c.id !== id))
    } catch (error) {
      console.error('Failed to delete class:', error)
    }
  }

  const value: ScheduleContextType = {
    subjects,
    classes,
    assignments,
    exams,
    addSubject,
    updateSubject,
    deleteSubject,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    addClass,
    updateClass,
    deleteClass
  }

  return (
    <ScheduleContext.Provider value={value}>
      {children}
    </ScheduleContext.Provider>
  )
}