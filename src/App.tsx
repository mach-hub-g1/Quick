import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Calendar, Clock, Target, Brain, Settings, BarChart3, Repeat } from 'lucide-react'
import Dashboard from './components/Dashboard'
import Schedule from './components/Schedule'
import StudySession from './components/StudySession'
import HabitTracker from './components/HabitTracker'
import SettingsPanel from './components/Settings'
import ProgressAnalytics from './components/ProgressAnalytics'
import RegularTaskReminder from './components/RegularTaskReminder'
import NotificationSystem from './components/NotificationSystem'
import VoiceAssistant from './components/VoiceAssistant'
import { NotificationProvider } from './contexts/NotificationContext'
import { ScheduleProvider } from './contexts/ScheduleContext'
import { initializeDatabase } from './services/database'
import './utils/accessibility' // Initialize accessibility features

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initializeDatabase()
        console.log('StudyMate Assistant initialized successfully')
      } catch (error) {
        console.error('Failed to initialize app:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeApp()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800">Loading StudyMate Assistant...</h2>
        </div>
      </div>
    )
  }

  return (
    <NotificationProvider>
      <ScheduleProvider>
        <Router>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <nav className="bg-white shadow-lg border-b border-gray-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <h1 className="text-xl sm:text-2xl font-bold text-indigo-600">StudyMate Assistant</h1>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center space-x-8">
                    <NavLink to="/" icon={<Calendar className="w-5 h-5" />} text="Dashboard" />
                    <NavLink to="/schedule" icon={<Clock className="w-5 h-5" />} text="Schedule" />
                    <NavLink to="/study" icon={<Brain className="w-5 h-5" />} text="Study" />
                    <NavLink to="/habits" icon={<Target className="w-5 h-5" />} text="Habits" />
                    <NavLink to="/tasks" icon={<Repeat className="w-5 h-5" />} text="Tasks" />
                    <NavLink to="/analytics" icon={<BarChart3 className="w-5 h-5" />} text="Analytics" />
                    <NavLink to="/settings" icon={<Settings className="w-5 h-5" />} text="Settings" />
                  </div>
                  {/* Mobile menu button */}
                  <div className="md:hidden flex items-center">
                    <button
                      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                      className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {/* Mobile menu */}
                {isMobileMenuOpen && (
                  <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50">
                      <MobileNavLink to="/" icon={<Calendar className="w-5 h-5" />} text="Dashboard" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/schedule" icon={<Clock className="w-5 h-5" />} text="Schedule" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/study" icon={<Brain className="w-5 h-5" />} text="Study" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/habits" icon={<Target className="w-5 h-5" />} text="Habits" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/tasks" icon={<Repeat className="w-5 h-5" />} text="Tasks" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/analytics" icon={<BarChart3 className="w-5 h-5" />} text="Analytics" onClick={() => setIsMobileMenuOpen(false)} />
                      <MobileNavLink to="/settings" icon={<Settings className="w-5 h-5" />} text="Settings" onClick={() => setIsMobileMenuOpen(false)} />
                    </div>
                  </div>
                )}
              </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/study" element={<StudySession />} />
                <Route path="/habits" element={<HabitTracker />} />
                <Route path="/tasks" element={<RegularTaskReminder />} />
                <Route path="/analytics" element={<ProgressAnalytics />} />
                <Route path="/settings" element={<SettingsPanel />} />
              </Routes>
            </main>

            <NotificationSystem />
            <VoiceAssistant />
          </div>
        </Router>
      </ScheduleProvider>
    </NotificationProvider>
  )
}

interface NavLinkProps {
  to: string
  icon: React.ReactNode
  text: string
}

const NavLink: React.FC<NavLinkProps> = ({ to, icon, text }) => {
  return (
    <Link
      to={to}
      className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-colors duration-200"
    >
      {icon}
      <span className="ml-2">{text}</span>
    </Link>
  )
}

interface MobileNavLinkProps {
  to: string
  icon: React.ReactNode
  text: string
  onClick: () => void
}

const MobileNavLink: React.FC<MobileNavLinkProps> = ({ to, icon, text, onClick }) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-colors duration-200"
    >
      {icon}
      <span className="ml-3">{text}</span>
    </Link>
  )
}

export default App