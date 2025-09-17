import React, { useState, useEffect } from 'react'
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import voiceService from '../services/voiceService'

const VoiceAssistant: React.FC = () => {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true)

  useEffect(() => {
    setIsSupported(voiceService.isVoiceSupported())
    
    // Check for microphone permission
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => console.log('Microphone access granted'))
        .catch(() => console.log('Microphone access denied'))
    }

    // Listen for voice timer commands in StudySession
    const handleVoiceTimerCommand = (event: CustomEvent) => {
      console.log('Voice timer command received:', event.detail.action)
    }

    window.addEventListener('voiceTimerCommand', handleVoiceTimerCommand as EventListener)
    
    return () => {
      window.removeEventListener('voiceTimerCommand', handleVoiceTimerCommand as EventListener)
    }
  }, [])

  const toggleListening = () => {
    if (!isSupported) {
      alert('Voice commands are not supported in your browser. Please use Chrome or Edge.')
      return
    }

    const newListening = voiceService.toggleListening()
    setIsListening(newListening)
    
    if (newListening) {
      voiceService.speak('Voice assistant activated. How can I help you?')
    } else {
      voiceService.speak('Voice assistant deactivated.')
    }
  }

  const toggleSpeech = () => {
    setIsSpeechEnabled(!isSpeechEnabled)
    if (!isSpeechEnabled) {
      voiceService.speak('Speech enabled')
    }
  }

  const testVoice = () => {
    voiceService.speak('Hello! I am your StudyMate voice assistant. I can help you navigate the app, control timers, and check your schedule.')
  }

  if (!isSupported) {
    return (
      <div className="fixed bottom-4 right-4 bg-gray-100 rounded-lg p-3 border border-gray-300">
        <p className="text-xs text-gray-600">Voice commands not supported</p>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 flex flex-col space-y-2">
      {/* Main voice control button */}
      <button
        onClick={toggleListening}
        className={`w-14 h-14 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center ${
          isListening 
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
        title={isListening ? 'Stop listening' : 'Start voice commands'}
        aria-label={isListening ? 'Stop listening' : 'Start voice commands'}
      >
        {isListening ? (
          <MicOff className="w-6 h-6" />
        ) : (
          <Mic className="w-6 h-6" />
        )}
      </button>

      {/* Speech toggle button */}
      <button
        onClick={toggleSpeech}
        className={`w-12 h-12 rounded-full shadow-md transition-all duration-200 flex items-center justify-center ${
          isSpeechEnabled 
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'bg-gray-400 hover:bg-gray-500 text-white'
        }`}
        title={isSpeechEnabled ? 'Disable speech' : 'Enable speech'}
        aria-label={isSpeechEnabled ? 'Disable speech' : 'Enable speech'}
      >
        {isSpeechEnabled ? (
          <Volume2 className="w-5 h-5" />
        ) : (
          <VolumeX className="w-5 h-5" />
        )}
      </button>

      {/* Test voice button */}
      <button
        onClick={testVoice}
        className="w-12 h-12 rounded-full bg-purple-500 hover:bg-purple-600 text-white shadow-md transition-all duration-200 flex items-center justify-center"
        title="Test voice assistant"
        aria-label="Test voice assistant"
      >
        <span className="text-xs font-bold">TEST</span>
      </button>

      {/* Voice status indicator */}
      {isListening && (
        <div className="bg-white rounded-lg p-3 shadow-lg border border-gray-200 min-w-48">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-700">Listening for commands...</span>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Try: "Go to dashboard", "Start timer", "What time is it?"
          </div>
        </div>
      )}
    </div>
  )
}

export default VoiceAssistant