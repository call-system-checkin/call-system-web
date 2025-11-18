'use client'

import React from 'react'

interface MultiGuestProgressProps {
  currentGuestNumber: number
  totalGuests: number
  confirmationCode: string
}

const MultiGuestProgress: React.FC<MultiGuestProgressProps> = ({
  currentGuestNumber,
  totalGuests,
  confirmationCode
}) => {
  if (totalGuests <= 1) return null

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-purple-900">
            Multiple Guests Reservation
          </h3>
          <p className="text-sm text-purple-700">
            Confirmation Code: <strong>{confirmationCode}</strong>
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-purple-900">
            {currentGuestNumber} / {totalGuests}
          </div>
          <p className="text-xs text-purple-700">Guests Completed</p>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-purple-200 rounded-full h-3">
        <div 
          className="bg-purple-600 h-3 rounded-full transition-all duration-500"
          style={{ width: `${(currentGuestNumber / totalGuests) * 100}%` }}
        />
      </div>
      
      <p className="text-xs text-purple-600 mt-2">
        {currentGuestNumber < totalGuests 
          ? `${totalGuests - currentGuestNumber} more guest(s) to complete check-in`
          : '✅ All guests completed!'}
      </p>
    </div>
  )
}

export default MultiGuestProgress
