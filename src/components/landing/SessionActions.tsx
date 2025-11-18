'use client'

import React from 'react'

interface SessionActionsProps {
  confirmationCode: string
  onAddGuest: () => void
  onNewSession: () => void
  onCallOperator: () => void
  onViewKeys: () => void
}

const SessionActions: React.FC<SessionActionsProps> = ({
  confirmationCode,
  onAddGuest,
  onNewSession,
  onCallOperator,
  onViewKeys
}) => {
  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-8 mb-6">
      {/* Success Header */}
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
        
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Check-In Complete!</h2>
          <p className="text-gray-600 mb-2">Confirmation Code: <span className="font-mono font-bold text-green-700">{confirmationCode}</span></p>
          <p className="text-sm text-gray-600">Your information has been submitted successfully.</p>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button
          onClick={onCallOperator}
          className="bg-white border-2 border-blue-500 rounded-lg p-4 hover:bg-blue-50 transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">📞</span>
            <span className="font-semibold text-gray-900">Call Operator</span>
          </div>
          <p className="text-sm text-gray-600">Video call for verification and room key</p>
        </button>

        <button
          onClick={onViewKeys}
          className="bg-white border border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🔑</span>
            <span className="font-semibold text-gray-900">View Room Keys</span>
          </div>
          <p className="text-sm text-gray-600">After operator approval</p>
        </button>
      </div>

      {/* Additional Actions */}
      <div className="border-t border-green-200 pt-4">
        <p className="text-xs text-gray-600 mb-3">Additional Options:</p>
        <div className="flex gap-2">
          {/* <button
            onClick={onAddGuest}
            className="px-3 py-1.5 text-xs bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
          >
            ➕ Add Another Guest
          </button> */}
          <button
            onClick={onNewSession}
            className="px-3 py-1.5 text-xs bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
          >
            Add Another Guest
          </button>
        </div>
      </div>
    </div>
  )
}

export default SessionActions
