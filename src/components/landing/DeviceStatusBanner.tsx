'use client'

import React from 'react'

interface DeviceStatusBannerProps {
  isRegistered: boolean
}

const DeviceStatusBanner: React.FC<DeviceStatusBannerProps> = ({ isRegistered }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
      <div className="flex items-center justify-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${isRegistered ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <span className="text-sm text-gray-600">
          {isRegistered ? '✅ Device ready for notifications' : '❌ Device registration required'}
        </span>
      </div>

      {!isRegistered && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-sm">
              <p className="font-medium text-yellow-800">Enable Notifications</p>
              <p className="text-yellow-700">Required to receive call-backs from operators</p>
            </div>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
          >
            Retry Setup
          </button>
        </div>
      )}
    </div>
  )
}

export default DeviceStatusBanner
