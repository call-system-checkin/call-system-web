import React from 'react'

interface DeviceResultsSummaryProps {
  totalDevices: number
  filteredCount: number
  searchTerm: string
  fcmFilter: string
}

export default function DeviceResultsSummary({ 
  totalDevices, 
  filteredCount, 
  searchTerm, 
  fcmFilter 
}: DeviceResultsSummaryProps) {
  if (totalDevices === 0) return null

  return (
    <div className="mb-4">
      <p className="text-sm text-gray-600">
        Showing {filteredCount} of {totalDevices} devices
        {searchTerm && (
          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            Search: "{searchTerm}"
          </span>
        )}
        {fcmFilter !== 'all' && (
          <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            {fcmFilter === 'active' ? 'Active FCM' : 'No FCM'}
          </span>
        )}
      </p>
    </div>
  )
}
