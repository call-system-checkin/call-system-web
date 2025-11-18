'use client'

import React from 'react'

interface NavigationBarProps {
  deviceRegistered: boolean
  checkInStep: string
  onCallOperator: () => void
  onStartCheckIn: () => void
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  deviceRegistered,
  checkInStep,
  onCallOperator,
  onStartCheckIn
}) => {
  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <img src="/logo.png" alt="Logo" className="h-8 w-8" />
            <span className="ml-2 text-xl font-semibold">Self Check-In</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCallOperator}
              disabled={!deviceRegistered}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                deviceRegistered
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-400 text-gray-600 cursor-not-allowed'
              }`}
            >
              📞 Call Operator
            </button>
            {checkInStep !== 'complete' && (
              <button
                onClick={onStartCheckIn}
                disabled={!deviceRegistered}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  deviceRegistered
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                }`}
              >
                📋 Start Check-In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavigationBar
