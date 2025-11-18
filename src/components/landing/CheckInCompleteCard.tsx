'use client'

import React from 'react'

interface CheckInCompleteCardProps {
  confirmationCode: string
  deviceRegistered: boolean
  onCallOperator: () => void
  onViewKeys: () => void
}

const CheckInCompleteCard: React.FC<CheckInCompleteCardProps> = ({
  confirmationCode,
  deviceRegistered,
  onCallOperator,
  onViewKeys
}) => {
  return (
    <div className="space-y-4 mb-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4">
            <span className="text-white text-xl">✓</span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-green-800">Check-In Submitted Successfully!</h3>
            <p className="text-green-700">
              Confirmation Code: <span className="font-bold">{confirmationCode}</span>
            </p>
          </div>
        </div>

        {/* Next Steps */}
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={onCallOperator}
            disabled={!deviceRegistered}
            className={`p-6 rounded-lg font-semibold text-left transition-all ${
              deviceRegistered 
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-400 text-gray-600 cursor-not-allowed'
            }`}
          >
            <div className="text-3xl mb-2">📞</div>
            <div className="text-lg font-bold mb-1">Step 1: Call Operator</div>
            <div className="text-sm opacity-90">Video call for identity verification</div>
          </button>
          
          <button
            onClick={onViewKeys}
            className="p-6 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-left shadow-lg hover:shadow-xl transition-all"
          >
            <div className="text-3xl mb-2">🔑</div>
            <div className="text-lg font-bold mb-1">Step 2: Get Room Keys</div>
            <div className="text-sm opacity-90">After operator approval</div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckInCompleteCard
