'use client'

import React from 'react'

interface IncomingCallModalProps {
  isOpen: boolean
  callId: string
  onAnswer: () => void
  onDecline: () => void
}

const IncomingCallModal: React.FC<IncomingCallModalProps> = ({
  isOpen,
  callId,
  onAnswer,
  onDecline
}) => {
  if (!isOpen) return null

  return (
    <div className="min-h-screen bg-opacity-30 backdrop-blur-[2px] flex items-center justify-center fixed inset-0 z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4 animate-pulse">
        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 715 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">📞 Incoming Call!</h2>
          <p className="text-gray-600 mb-6">An operator is calling you back</p>
          
          <div className="space-y-3">
            <button
              onClick={onAnswer}
              className="w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 transition-colors font-bold text-lg"
            >
              🎥 Answer Call
            </button>
            
            <button
              onClick={onDecline}
              className="w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
            >
              ❌ Decline
            </button>
          </div>
          
          <p className="text-xs text-gray-500 mt-4">
            Call ID: {callId}
          </p>
        </div>
      </div>
    </div>
  )
}

export default IncomingCallModal
