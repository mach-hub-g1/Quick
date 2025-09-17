class VoiceCommandService {
  private recognition: any = null
  private synthesis: SpeechSynthesis | null = null
  private isListening = false
  private isSupported = false

  constructor() {
    // Check for browser support
    this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
    
    if (this.isSupported) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      this.recognition = new SpeechRecognition()
      this.synthesis = window.speechSynthesis
      
      this.setupRecognition()
    }
  }

  private setupRecognition() {
    if (!this.recognition) return

    this.recognition.continuous = true
    this.recognition.interimResults = false
    this.recognition.lang = 'en-US'

    this.recognition.onstart = () => {
      this.isListening = true
      console.log('Voice recognition started')
    }

    this.recognition.onend = () => {
      this.isListening = false
      console.log('Voice recognition ended')
    }

    this.recognition.onerror = (event: any) => {
      console.error('Voice recognition error:', event.error)
      this.isListening = false
    }

    this.recognition.onresult = (event: any) => {
      const last = event.results.length - 1
      const command = event.results[last][0].transcript.toLowerCase().trim()
      
      console.log('Voice command received:', command)
      this.processCommand(command)
    }
  }

  private processCommand(command: string) {
    // Navigation commands
    if (command.includes('dashboard') || command.includes('home')) {
      this.speak('Going to dashboard')
      window.location.hash = '#/'
    } else if (command.includes('schedule') || command.includes('calendar')) {
      this.speak('Opening schedule')
      window.location.hash = '#/schedule'
    } else if (command.includes('study') || command.includes('pomodoro')) {
      this.speak('Opening study session')
      window.location.hash = '#/study'
    } else if (command.includes('habits') || command.includes('tracker')) {
      this.speak('Opening habit tracker')
      window.location.hash = '#/habits'
    } else if (command.includes('analytics') || command.includes('progress')) {
      this.speak('Opening analytics')
      window.location.hash = '#/analytics'
    } else if (command.includes('settings')) {
      this.speak('Opening settings')
      window.location.hash = '#/settings'
    }
    
    // Timer commands
    else if (command.includes('start timer') || command.includes('start pomodoro')) {
      this.speak('Starting pomodoro timer')
      this.triggerTimerAction('start')
    } else if (command.includes('pause timer') || command.includes('stop timer')) {
      this.speak('Pausing timer')
      this.triggerTimerAction('pause')
    } else if (command.includes('reset timer')) {
      this.speak('Resetting timer')
      this.triggerTimerAction('reset')
    }
    
    // Information commands
    else if (command.includes('what time') || command.includes('current time')) {
      const now = new Date()
      const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      this.speak(`Current time is ${timeString}`)
    } else if (command.includes('next class') || command.includes('upcoming class')) {
      this.speak('Checking your next class')
      // This would integrate with the schedule context
    } else if (command.includes('assignments') || command.includes('homework')) {
      this.speak('You have pending assignments. Check your dashboard for details.')
    }
    
    // Habit commands
    else if (command.includes('mark habit') || command.includes('complete habit')) {
      this.speak('Which habit would you like to mark as complete?')
    } else if (command.includes('gym completed') || command.includes('workout done')) {
      this.speak('Great job! Marking gym session as complete')
      // This would integrate with the habit tracker
    }
    
    // Study commands
    else if (command.includes('break time') || command.includes('take break')) {
      this.speak('Time for a break! Remember to stretch and rest your eyes.')
    } else if (command.includes('focus mode') || command.includes('study mode')) {
      this.speak('Entering focus mode. Notifications will be minimized.')
    }
    
    // Help commands
    else if (command.includes('help') || command.includes('commands')) {
      this.speak('I can help you navigate, start timers, check schedules, and track habits. Try saying: go to dashboard, start timer, or what time is it.')
    }
    
    // Motivational commands
    else if (command.includes('motivate me') || command.includes('motivation')) {
      const motivationalQuotes = [
        'You are capable of amazing things! Keep going!',
        'Every study session brings you closer to your goals.',
        'Consistency is key. You are building great habits!',
        'Your future self will thank you for the work you do today.',
        'Small progress is still progress. Keep moving forward!'
      ]
      const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
      this.speak(randomQuote)
    }
    
    // Default response
    else {
      this.speak('Sorry, I did not understand that command. Try saying "help" for available commands.')
    }
  }

  private triggerTimerAction(action: 'start' | 'pause' | 'reset') {
    // Dispatch custom event that the StudySession component can listen to
    const event = new CustomEvent('voiceTimerCommand', { 
      detail: { action } 
    })
    window.dispatchEvent(event)
  }

  public speak(text: string, options: { rate?: number, pitch?: number, volume?: number } = {}) {
    if (!this.synthesis) return

    // Cancel any ongoing speech
    this.synthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = options.rate || 0.9
    utterance.pitch = options.pitch || 1
    utterance.volume = options.volume || 0.8
    
    // Try to use a natural voice
    const voices = this.synthesis.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.lang.startsWith('en')
    )
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    this.synthesis.speak(utterance)
  }

  public startListening() {
    if (!this.isSupported || !this.recognition) {
      console.warn('Speech recognition not supported')
      return false
    }

    if (this.isListening) {
      console.log('Already listening')
      return true
    }

    try {
      this.recognition.start()
      return true
    } catch (error) {
      console.error('Failed to start voice recognition:', error)
      return false
    }
  }

  public stopListening() {
    if (!this.recognition || !this.isListening) return

    this.recognition.stop()
  }

  public toggleListening() {
    if (this.isListening) {
      this.stopListening()
    } else {
      this.startListening()
    }
    return this.isListening
  }

  public isVoiceSupported(): boolean {
    return this.isSupported
  }

  public isMicrophoneActive(): boolean {
    return this.isListening
  }

  // Accessibility features
  public announcePageChange(pageName: string) {
    this.speak(`Navigated to ${pageName}`)
  }

  public announceNotification(title: string, message: string) {
    this.speak(`Notification: ${title}. ${message}`)
  }

  public announceTimerComplete(sessionType: string) {
    if (sessionType === 'pomodoro') {
      this.speak('Pomodoro session complete! Time for a break.')
    } else {
      this.speak('Break time is over! Ready for another focused session?')
    }
  }

  public announceHabitComplete(habitName: string) {
    this.speak(`Great job! You completed ${habitName}`)
  }

  // Screen reader support
  public announceScreenReaderContent(content: string) {
    // Create a visually hidden element for screen readers
    const announcement = document.createElement('div')
    announcement.setAttribute('aria-live', 'polite')
    announcement.setAttribute('aria-atomic', 'true')
    announcement.style.position = 'absolute'
    announcement.style.left = '-10000px'
    announcement.style.width = '1px'
    announcement.style.height = '1px'
    announcement.style.overflow = 'hidden'
    
    document.body.appendChild(announcement)
    announcement.textContent = content
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement)
    }, 1000)
  }
}

// Global voice service instance
export const voiceService = new VoiceCommandService()
export default voiceService

// Type declarations for Speech API
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}