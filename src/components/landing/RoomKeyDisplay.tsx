'use client'

import React, { useEffect, useState } from 'react'
import axiosInstance from '@/libs/axios'

interface RoomKey {
  room_number: string
  door_code: string
}

interface RoomKeyDisplayProps {
  confirmationCode: string
  onClose?: () => void
}

const RoomKeyDisplay: React.FC<RoomKeyDisplayProps> = ({ confirmationCode, onClose }) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [roomKeys, setRoomKeys] = useState<RoomKey[]>([])
  const [checkInDate, setCheckInDate] = useState('')
  const [checkOutDate, setCheckOutDate] = useState('')
  const [passportApproved, setPassportApproved] = useState(false)
  const [countdown, setCountdown] = useState(30)

  useEffect(() => {
    fetchRoomKeys()
  }, [confirmationCode])

  // Auto-close after 15 seconds when room keys are successfully displayed
  useEffect(() => {
    if (roomKeys.length > 0 && passportApproved) {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            handleClose()
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [roomKeys, passportApproved])

  const handleClose = () => {
    // Clear all check-in data
    localStorage.removeItem('checkin_complete')
    localStorage.removeItem('guest_checkin_data')
    
    if (onClose) {
      onClose()
    }
  }

  const fetchRoomKeys = async () => {
    try {
      setLoading(true)
      setError('')
      
      console.log('[RoomKeyDisplay] Fetching room keys for:', confirmationCode)
      
      const response = await axiosInstance.post<{
        status: string
        message: string
        data: {
          keys: RoomKey[]
          check_in_date: string
          check_out_date: string
          passport_approved: boolean
          confirmation_code: string
        }
      }>('/online-checkin/key-code', {
        confirmation_code: confirmationCode
      }, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key'
        }
      })
      
      console.log('[RoomKeyDisplay] Response:', response.data)

      if (response.data && response.data.status === 'success') {
        const data = response.data.data
        
        // Check if passport is approved
        if (data.passport_approved && data.keys && data.keys.length > 0) {
          setRoomKeys(data.keys)
          setCheckInDate(data.check_in_date)
          setCheckOutDate(data.check_out_date)
          setPassportApproved(data.passport_approved)
        } else {
          // Not approved yet - show message to call operator
          setError('not_approved')
        }
      } else if (response.data && response.data.message === 'passport_not_approved') {
        setError('not_approved')
      } else {
        setError('Failed to retrieve room keys. Please contact support.')
      }
    } catch (err: any) {
      console.error('Error fetching room keys:', err)
      setError(err.response?.data?.message || 'Failed to retrieve room keys')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Room Information...</h2>
          <p className="text-gray-600">Please wait</p>
        </div>
      </div>
    )
  }

  if (error && !passportApproved) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">📞 Call Operator Required</h2>
            <p className="text-gray-700 mb-2 font-medium">Your check-in has been submitted!</p>
            <p className="text-gray-600 mb-6 text-sm">
              Please call the operator for identity verification. After approval, your room keys will be available here.
            </p>
            
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-700 font-medium mb-2">Confirmation Code:</p>
              <p className="text-3xl font-bold text-blue-900">{confirmationCode}</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Important:</strong> You must complete the video call with the operator before accessing your room keys.
              </p>
            </div>
          </div>
          
          {/* <button
            onClick={fetchRoomKeys}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 font-medium mb-3"
          >
            ✓ I Called - Check for Keys
          </button> */}
          
          {onClose && (
            <button
              onClick={handleClose}
              className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    )
  }

  if (!roomKeys || roomKeys.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Room Assigned</h2>
          <p className="text-gray-600 mb-4">Please contact the operator to assign your room.</p>
          {onClose && (
            <button
              onClick={onClose}
              className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        {/* Success Icon */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🎉 Check-In Complete!</h1>
          <p className="text-gray-600">Your room is ready. Welcome!</p>
        </div>

        {/* Confirmation Code */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-600 font-medium mb-1">Confirmation Code</p>
          <p className="text-2xl font-bold text-blue-900">{confirmationCode}</p>
        </div>

        {/* Stay Dates */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Check-In</p>
            <p className="text-lg font-semibold text-gray-900">{checkInDate}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Check-Out</p>
            <p className="text-lg font-semibold text-gray-900">{checkOutDate}</p>
          </div>
        </div>

        {/* Room Keys */}
        <div className="space-y-4 mb-6">
          <h2 className="text-xl font-bold text-gray-900">Your Room Details</h2>
          {roomKeys.map((key, index) => (
            <div key={index} className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Room Number</p>
                    <p className="text-3xl font-bold text-gray-900">{key.room_number}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-dashed border-green-400">
                <p className="text-sm text-gray-600 font-medium mb-2">🔑 Door Code</p>
                <div className="flex items-center justify-between">
                  <p className="text-4xl font-bold text-green-600 tracking-widest">{key.door_code}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-sm font-medium text-yellow-800 mb-2">📝 Important Instructions:</p>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• Enter the door code on the keypad at your room door</li>
            <li>• Keep this code private and secure</li>
            <li>• If you have any issues, contact the front desk</li>
          </ul>
        </div>

        {/* Auto-close countdown */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-center">
          <p className="text-sm text-blue-700">
            🕐 This screen will automatically close in <span className="font-bold text-xl">{countdown}</span> seconds
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {onClose && (
            <button
              onClick={handleClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 font-medium"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default RoomKeyDisplay
