import React from 'react'
import { Device } from './hook/fetchDevices'
import { useCopyToClipboard } from './hook/copyToClipboard'

interface DeviceTableProps {
  devices: Device[]
  loading: boolean
  onCallBack: (device: Device) => void
  onDelete: (deviceId: string) => void
}

export default function DeviceTable({ devices, loading, onCallBack, onDelete }: DeviceTableProps) {
  const { copiedId, copyToClipboard } = useCopyToClipboard()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const getTimeSinceUpdate = (dateString: string) => {
    const now = new Date().getTime()
    const updated = new Date(dateString).getTime()
    const diffMs = now - updated
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays > 0) return `${diffDays}d ago`
    if (diffHours > 0) return `${diffHours}h ago`
    return 'Just now'
  }

  if (loading && devices.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading devices...</p>
      </div>
    )
  }

  if (devices.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <p className="text-lg font-medium text-gray-600">No devices match your filters</p>
        <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filter criteria</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Device</th>
            <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Type</th>
            <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">FCM Status</th>
            <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Last Updated</th>
            <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {devices.map((device, index) => {
            const formatted = formatDate(device.lastUpdated)
            const hasValidFcm = device.fcmToken && device.fcmToken !== 'no-fcm-token'

            return (
              <tr key={device._id} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition-colors duration-150`}>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${hasValidFcm ? 'bg-green-100' : 'bg-gray-100'}`}>
                        <svg className={`w-5 h-5 ${hasValidFcm ? 'text-green-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded max-w-[200px] truncate" title={device.deviceId}>
                          {device.deviceId.length > 20 ? `${device.deviceId.substring(0, 20)}...` : device.deviceId}
                        </span>
                        <button
                          onClick={() => copyToClipboard(device.deviceId, 'deviceId')}
                          className="p-1 rounded hover:bg-gray-200 transition-colors"
                          title="Copy Device ID"
                        >
                          {copiedId === `deviceId-${device.deviceId}` ? (
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          )}
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Guest ID: {device.guestId === device.deviceId ? 'Same as Device ID' : device.guestId}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                    {device.deviceType || 'Unknown'}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full ${hasValidFcm
                      ? 'bg-green-100 text-green-800 border border-green-200'
                      : 'bg-red-100 text-red-800 border border-red-200'
                      }`}>
                      {hasValidFcm ? (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Active
                        </>
                      ) : (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                          No FCM
                        </>
                      )}
                    </span>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{formatted.date}</div>
                    <div className="text-sm text-gray-500">{formatted.time}</div>
                    <div className="text-xs text-gray-400 mt-1">{getTimeSinceUpdate(device.lastUpdated)}</div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    {/* Call Back Button */}
                    {device.fcmToken && device.fcmToken !== 'no-fcm-token' ? (
                      <button
                        onClick={() => onCallBack(device)}
                        className="inline-flex items-center px-3 py-2 border border-indigo-300 text-sm font-medium rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        Call Back
                      </button>
                    ) : (
                      <span className="inline-flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-100 rounded-lg border border-gray-200">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        No FCM
                      </span>
                    )}

                    {/* Delete Button */}
                    <button
                      onClick={() => onDelete(device.deviceId)}
                      className="inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-lg text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
