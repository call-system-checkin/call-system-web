'use client'

import React from 'react'

interface CodeInputModalProps {
  isOpen: boolean
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onCancel: () => void
}

const CodeInputModal: React.FC<CodeInputModalProps> = ({
  isOpen,
  value,
  onChange,
  onSubmit,
  onCancel
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0  bg-opacity-30 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Enter Confirmation Code</h2>
        <p className="text-sm text-gray-600 mb-6">Please enter your reservation code to continue</p>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          onKeyPress={(e) => e.key === 'Enter' && onSubmit()}
          placeholder="e.g., R118900"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-xl font-bold uppercase focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-6"
          autoFocus
        />
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={!value.trim()}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}

export default CodeInputModal
