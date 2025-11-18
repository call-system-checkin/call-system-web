'use client'

import React, { useEffect } from 'react'

interface SuccessNotificationProps {
  isOpen: boolean
  title: string
  message: string
  onClose: () => void
  autoCloseSeconds?: number
}

const SuccessNotification: React.FC<SuccessNotificationProps> = ({
  isOpen,
  title,
  message,
  onClose,
  autoCloseSeconds = 5
}) => {
  useEffect(() => {
    if (isOpen && autoCloseSeconds > 0) {
      const timer = setTimeout(onClose, autoCloseSeconds * 1000)
      return () => clearTimeout(timer)
    }
  }, [isOpen, autoCloseSeconds, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0  bg-opacity-30 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        {/* Success Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
            <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-3 text-center">
          {title}
        </h2>

        {/* Message */}
        <p className="text-gray-600 text-center mb-6">
          {message}
        </p>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
        >
          Got it!
        </button>

        {/* Auto-close indicator */}
        {autoCloseSeconds > 0 && (
          <p className="text-xs text-gray-500 text-center mt-3">
            This will close automatically in {autoCloseSeconds} seconds
          </p>
        )}
      </div>
    </div>
  )
}

export default SuccessNotification
