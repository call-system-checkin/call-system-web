'use client'

import React from 'react'

interface ValidationLoaderProps {
  isValidating: boolean
}

const ValidationLoader: React.FC<ValidationLoaderProps> = ({ isValidating }) => {
  if (!isValidating) return null

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Validating Confirmation Code...</h2>
        <p className="text-gray-600">Please wait</p>
      </div>
    </div>
  )
}

export default ValidationLoader
