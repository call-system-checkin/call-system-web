'use client'

import React from 'react'

interface QuickActionsCardsProps {
  deviceRegistered: boolean
  onStartCheckIn: () => void
  onCallOperator: () => void
}

const QuickActionsCards: React.FC<QuickActionsCardsProps> = ({
  deviceRegistered,
  onStartCheckIn,
  onCallOperator
}) => {
  return (
    <div className="grid md:grid-cols-2 gap-4 mb-6">
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-sm p-6 border-2 border-green-200">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Self Check-In</h3>
            <p className="text-sm text-gray-600">Complete check-in yourself</p>
          </div>
        </div>
        <button
          onClick={onStartCheckIn}
          disabled={!deviceRegistered}
          className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
            deviceRegistered
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-400 text-gray-600 cursor-not-allowed'
          }`}
        >
          📋 Start Check-In Process
        </button>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-sm p-6 border-2 border-blue-200">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Need Help?</h3>
            <p className="text-sm text-gray-600">Talk to an operator</p>
          </div>
        </div>
        <button
          onClick={onCallOperator}
          disabled={!deviceRegistered}
          className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
            deviceRegistered
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-400 text-gray-600 cursor-not-allowed'
          }`}
        >
          📞 Call Operator Now
        </button>
      </div>
    </div>
  )
}

export default QuickActionsCards
