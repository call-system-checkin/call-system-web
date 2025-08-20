"use client"

import { useEffect, useState } from 'react'
import axiosInstance from '@/libs/axios'

interface Device {
  _id: string
  deviceId: string
  guestId: string
  deviceType: string
  fcmToken: string
  lastUpdated: string
  __v: number
}

// Add this interface
interface CallBackDeviceInfo {
  deviceId: string;
  fcmToken: string;
  deviceType?: string;
}

export default function DevicePage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalDevices, setTotalDevices] = useState(0)
  const [hasMoreDevices, setHasMoreDevices] = useState(true)
  const [hasPreviousDevices, setHasPreviousDevices] = useState(false)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [deviceToDelete, setDeviceToDelete] = useState<string | null>(null)
  // Add these new state variables
  const [callBackDeviceInfo, setCallBackDeviceInfo] = useState<CallBackDeviceInfo | null>(null)

  const devicesPerPage = 10

  const fetchDevices = async (page: number = 1) => {
    setLoading(true)
    setError('')

    try {
      const skip = (page - 1) * devicesPerPage
      interface DevicesResponse {
        success: boolean;
        devices?: Device[];
      }

      const response = await axiosInstance.get<DevicesResponse>('/device/all', {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        },
        params: {
          take: devicesPerPage,
          skip: skip
        }
      })

      const data: DevicesResponse = response.data

      if (data && data.success) {
        const fetchedDevices = data.devices || []
        setDevices(fetchedDevices)
        setTotalDevices(fetchedDevices.length)
        setHasMoreDevices(fetchedDevices.length === devicesPerPage)
        setHasPreviousDevices(page > 1)
        setCurrentPage(page)

        console.log('[DevicePage] Fetched devices:', {
          page,
          count: fetchedDevices.length,
          hasMore: fetchedDevices.length === devicesPerPage
        })
      } else {
        setError('Failed to fetch devices')
      }
    } catch (err) {
      console.error('[DevicePage] Error fetching devices:', err)
      setError('Error fetching devices. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Implement device soft delete (remove confirm, since modal already confirms)
  const handleDeleteDevice = async (deviceId: string) => {
    if (!deviceId) return;

    try {
      setLoading(true);
      setError('');
      // Call backend soft delete endpoint
      const response = await axiosInstance.delete<{ success: boolean }>(`/device/${deviceId}`, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        }
      });
      if (response.data && response.data.success) {
        // Refresh device list
        await fetchDevices(currentPage);
        setError('');
      } else {
        setError('Failed to delete device.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Error deleting device. Please try again.');
      console.error('[DevicePage] Error deleting device:', err);
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(`${type}-${text}`)
      setTimeout(() => setCopiedId(''), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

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

  useEffect(() => {
    fetchDevices(1)
  }, [])

  const handleNextPage = () => {
    if (!loading && hasMoreDevices) {
      fetchDevices(currentPage + 1)
    }
  }

  const handlePreviousPage = () => {
    if (!loading && hasPreviousDevices) {
      fetchDevices(currentPage - 1)
    }
  }

  const handleCallBackFromDevice = (device: Device) => {
    if (device.fcmToken && device.fcmToken !== 'no-fcm-token') {
      setCallBackDeviceInfo({
        deviceId: device.deviceId,
        fcmToken: device.fcmToken,
        deviceType: device.deviceType,
      });
    } else {
      alert('No valid FCM token found for this device.');
    }
  };

  const handleCallBack = async () => {
    if (!callBackDeviceInfo?.deviceId || !callBackDeviceInfo?.fcmToken) {
      alert('Missing required fields for call back.');
      return;
    }
    
    const payload = {
      callId: `callback-${Date.now()}`, // Generate a callback ID
      deviceId: callBackDeviceInfo.deviceId,
    };
    
    console.log('[DevicePage] Calling back device:', payload);
    
    try {
      const response = await axiosInstance.post<{ success: boolean; roomName?: string; operatorToken?: string }>('/device/call-back', payload, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        }
      });
      
      console.log('[DevicePage] Call back response:', response);

      // If operatorToken is missing, request it from backend before redirecting
      if (
        response.data?.success &&
        response.data.roomName &&
        !response.data.operatorToken
      ) {
        // Request operator token for the room
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const operatorIdentity = user.id || user.email || 'operator';
        const tokenRes = await axiosInstance.post<{ success: boolean; token: string }>('/rooms/join', {
          roomName: response.data.roomName,
          identity: operatorIdentity,
          userType: 'operator'
        });
        if (tokenRes.data?.success && tokenRes.data.token) {
          window.location.href = `/home/call?room=${response.data.roomName}&token=${tokenRes.data.token}&callId=${payload.callId}`;
        } else {
          alert('Failed to get operator token for room.');
        }
        return;
      }

      // Redirect operator to the room if operatorToken is present
      if (
        response.data?.success &&
        response.data.roomName &&
        response.data.operatorToken
      ) {
        window.location.href = `/home/call?room=${response.data.roomName}&token=${response.data.operatorToken}&callId=${payload.callId}`;
      } else {
        alert('Call back notification sent but missing operator token.');
      }
      
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to send call back notification.');
      console.error('[DevicePage] Call back error:', err);
    }
  };

  return (
    <div className="w-full h-full bg-gray-50 p-6">

      <div className="w-full h-full">
        <button className='flex fle-col mb-5'>
          <a
            href="/home"
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <svg
              className={`w-6 h-6 transform transition-transform duration-200`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <p>Back</p>
          </a>
        </button>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Registered Devices</h1>
          <p className="text-gray-600 mt-2">Manage all registered guest devices and their FCM tokens</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Devices Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {loading && devices.length === 0 ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading devices...</p>
            </div>
          ) : devices.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <p className="text-lg font-medium text-gray-600">No devices found</p>
              <p className="text-sm text-gray-400 mt-2">Registered devices will appear here</p>
            </div>
          ) : (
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
                            {hasValidFcm && (
                              <button
                                onClick={() => copyToClipboard(device.fcmToken, 'fcmToken')}
                                className="p-1 rounded hover:bg-gray-200 transition-colors"
                                title="Copy FCM Token"
                              >
                                {/* {copiedId === `fcmToken-${device.fcmToken}` ? (
                                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                  </svg>
                                ) : (
                                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                  </svg>
                                )} */}
                              </button>
                            )}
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
                                onClick={() => handleCallBackFromDevice(device)}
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
                              onClick={() => {
                                setDeviceToDelete(device.deviceId)
                                setShowConfirmModal(true)
                              }}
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
          )}


          {showConfirmModal && (
            <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-opacity-40 z-50">
              <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm w-full">
                <h2 className="text-lg font-semibold mb-4 text-center">Confirm Deletion</h2>
                <p className="mb-6 text-center">Are you sure you want to delete this device?</p>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      if (deviceToDelete) {
                        await handleDeleteDevice(deviceToDelete)
                        setShowConfirmModal(false)
                        setDeviceToDelete(null)
                      }
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Call Back Modal - Similar to the one in call history */}
          {callBackDeviceInfo && (
            <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 ease-out border border-gray-200">
                <div className="text-center">
                  {/* Icon */}
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Call Back Device</h3>
                  <p className="text-gray-600 mb-6">Ready to call back this device?</p>
                  
                  {/* Device Info */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600">Device ID:</span>
                        <span className="text-sm font-mono text-gray-900 bg-white px-2 py-1 rounded border">
                          {callBackDeviceInfo.deviceId.length > 20 ? 
                            `${callBackDeviceInfo.deviceId.substring(0, 20)}...` : 
                            callBackDeviceInfo.deviceId
                          }
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600">Device Type:</span>
                        <span className="text-sm text-gray-900 font-medium">
                          {callBackDeviceInfo.deviceType || 'Unknown'}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600">Status:</span>
                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                          Ready
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setCallBackDeviceInfo(null)}
                      className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    
                    <button
                      onClick={handleCallBack}
                      className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Call Now
                    </button>
                  </div>
                  
                  {/* Small note */}
                  <p className="text-xs text-gray-500 mt-4">
                    This will send a notification to the device and start a video call
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Pagination */}
          {!loading && devices.length > 0 && (hasPreviousDevices || hasMoreDevices) && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <div className="flex items-center justify-between">
                {/* Previous Button */}
                <button
                  onClick={handlePreviousPage}
                  disabled={loading || !hasPreviousDevices}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                  </svg>
                  Previous Page
                </button>

                {/* Page Info */}
                <div className="text-center">
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                      <span className="text-sm text-gray-600">Loading...</span>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600">
                      <div className="font-medium">Page {currentPage}</div>
                      <div className="text-xs">
                        Showing {devices.length} devices
                      </div>
                    </div>
                  )}
                </div>

                {/* Next Button */}
                <button
                  onClick={handleNextPage}
                  disabled={loading || !hasMoreDevices}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next Page
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              {/* Status Info */}
              {!loading && (
                <div className="mt-3 text-center">
                  <div className="text-xs text-gray-500">
                    {hasPreviousDevices && <span>← Previous available</span>}
                    {hasPreviousDevices && hasMoreDevices && <span className="mx-2">•</span>}
                    {hasMoreDevices && <span>Next available →</span>}
                    {!hasPreviousDevices && !hasMoreDevices && (
                      <span>All devices loaded</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary Stats */}
        {!loading && devices.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-500">Total Devices</div>
                  <div className="text-2xl font-bold text-gray-900">{devices.length}</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-500">Active FCM</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {devices.filter(d => d.fcmToken && d.fcmToken !== 'no-fcm-token').length}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-500">No FCM</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {devices.filter(d => !d.fcmToken || d.fcmToken === 'no-fcm-token').length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

