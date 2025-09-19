"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFCM } from '@/hooks/use-fcm'
import axiosInstance from '@/libs/axios'
import { parseError } from "@/utils/error-handler"

function detectDeviceType() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  if (/android/i.test(ua)) return 'Android'
  if (/iPad|iPhone|iPod/.test(ua)) return 'iOS'
  if (/Win/.test(ua)) return 'Windows'
  if (/Mac/.test(ua)) return 'Mac'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Unknown'
}

export default function LandingPage() {
  const router = useRouter()
  const fcm = useFCM()
  const [deviceRegistered, setDeviceRegistered] = useState(false)
  const [guestId, setGuestId] = useState('')
  const [incomingCall, setIncomingCall] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestFormData, setGuestFormData] = useState({
    name: '',
    language: 'en',
    code_confirmed: '' // add this field
  })

  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return

    // Generate a guestId and store in localStorage if not present
    let storedGuestId = localStorage.getItem('guestId')
    if (!storedGuestId) {
      storedGuestId = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`
      localStorage.setItem('guestId', storedGuestId)
    }
    setGuestId(storedGuestId)

    // Request FCM token and register device
    const registerGuestDevice = async () => {
      try {
        let fcmToken = ''
        let registrationSuccessful = false
        
        // Check if we have cached device info
        const cachedGuestDevice = localStorage.getItem('guestDevice');
        
        if (cachedGuestDevice) {
          try {
            const parsed = JSON.parse(cachedGuestDevice);
            const lastUpdated = new Date(parsed.lastUpdated || 0);
            const hoursSinceUpdate = (Date.now() - lastUpdated.getTime()) / (1000 * 60 * 60);
            
            console.log(`[LandingPage] Found cached device info (${hoursSinceUpdate.toFixed(1)} hours old)`);
            
            // If device was registered recently (within 1 hour) and has valid FCM token, skip re-registration
            if (hoursSinceUpdate < 1 && parsed.fcmToken && parsed.fcmToken !== 'no-fcm-token' && parsed.guestId === storedGuestId) {
              console.log('[LandingPage] ✅ Using recent device registration, skipping re-registration');
              setDeviceRegistered(true);
              return;
            }
          } catch (e) {
            console.warn('[LandingPage] Failed to parse cached device data');
          }
        }
        
        // Get FCM token - REQUIRED for registration
        try {
          console.log('[LandingPage] Getting FCM token...');
          fcmToken = await fcm.getFCMToken() || '';
          registrationSuccessful = !!fcmToken;
          console.log(`[LandingPage] FCM token result: ${fcmToken ? 'obtained' : 'failed'}`);
          
          if (!fcmToken) {
            console.error('[LandingPage] ❌ FCM token is required but not available');
            // Show user-friendly error message
            setDeviceRegistered(false);
            return;
          }
          
        } catch (fcmError) {
          console.error('[LandingPage] ❌ FCM token generation failed:', fcmError);
          setDeviceRegistered(false);
          return;
        }
        
        const deviceType = detectDeviceType()
        
        if (storedGuestId && fcmToken) {
          console.log('[LandingPage] 📡 Registering device with backend:', {
            deviceId: storedGuestId,
            deviceType,
            hasFcmToken: !!fcmToken,
            fcmTokenPreview: fcmToken.substring(0, 30) + '...'
          });
          
          try {
            // Register device - will fail if FCM token is invalid
            const response = await axiosInstance.post('/online-checkin/register_fcm_token', {
              deviceId: storedGuestId,
              guestId: storedGuestId,
              deviceType,
              fcmToken: fcmToken,
            }, {
              headers: {
                'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',  
              }
            })
            
            // Update localStorage with fresh data
            localStorage.setItem('guestDevice', JSON.stringify({ 
              guestId: storedGuestId, 
              deviceType, 
              fcmToken: fcmToken,
              registrationSuccessful: true,
              lastUpdated: new Date().toISOString(),
              backendResponse: response.data
            }))
            
            setDeviceRegistered(true)
            console.log('[LandingPage] ✅ Device registration completed:', {
              deviceId: storedGuestId,
              fcmEnabled: true,
              deviceType,
              fcmTokenPreview: fcmToken.substring(0, 20) + '...',
              backendResponse: response.data
            })
            
          } catch (registrationError) {
            console.error('[LandingPage] ❌ Device registration failed:', registrationError);
            setDeviceRegistered(false);
            
            // Store the error for user feedback
            localStorage.setItem('registrationError', JSON.stringify({
              error: typeof registrationError === 'object' && registrationError !== null && 'message' in registrationError
                ? (registrationError as { message?: string }).message || 'Registration failed'
                : 'Registration failed',
              timestamp: new Date().toISOString(),
              reason: 'FCM_TOKEN_REQUIRED'
            }));
          }
        } else {
          console.error('[LandingPage] ❌ Missing required data for registration');
          setDeviceRegistered(false);
        }
      } catch (err) {
        console.error('[LandingPage] Failed to register guest device:', err)
        setDeviceRegistered(false);
      }
    }

    registerGuestDevice()

    // Listen for call-back notifications from service worker
    const handleMessage = (event: MessageEvent) => {
      console.log('[LandingPage] Received message:', event.data)
      
      // Handle different message formats
      let callBackData = null
      
      // Check if it's a CALL_BACK message from service worker
      if (event.data && event.data.type === 'CALL_BACK') {
        callBackData = event.data.payload
      }
      // Check if it's a PUSH_EVENT from service worker
      else if (event.data && event.data.type === 'PUSH_EVENT' && event.data.payload?.data?.type === 'CALL_BACK') {
        callBackData = event.data.payload.data
      }
      
      if (callBackData) {
        const { roomName, guestToken, callId } = callBackData
        console.log('[LandingPage] CALL_BACK received:', { roomName, guestToken, callId })
        
        if (roomName && guestToken && callId) {
          // Show incoming call UI
          setIncomingCall({ roomName, guestToken, callId })
        }
      }
    }

    // Listen for foreground FCM messages
    const handleForegroundMessage = (payload: any) => {
      console.log('[LandingPage] Foreground FCM message received:', payload)
      
      if (payload.data && payload.data.type === 'CALL_BACK') {
        const { roomName, guestToken, callId } = payload.data
        console.log('[LandingPage] FCM CALL_BACK received:', { roomName, guestToken, callId })
        
        if (roomName && guestToken && callId) {
          setIncomingCall({ roomName, guestToken, callId })
        }
      }
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleMessage)
    }

    // Set up FCM foreground message listener
    if (fcm.onMessage) {
      fcm.onMessage(handleForegroundMessage)
    }

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleMessage)
      }
    }
  }, [fcm, router])

  const handleJoinCall = () => {
    if (incomingCall) {
      console.log('[LandingPage] Joining call with tokens:', {
        roomName: incomingCall.roomName,
        guestToken: incomingCall.guestToken,
        callId: incomingCall.callId
      })
      
      // Store guest data for the call page
      localStorage.setItem('guest_data', JSON.stringify({
        name: 'Guest User',
        language: 'en',
        guestToken: incomingCall.guestToken,
        roomName: incomingCall.roomName,
        callId: incomingCall.callId,
        fcmToken: '', // Will be retrieved from localStorage if needed
        deviceType: detectDeviceType(),
        isCallBack: true, // Flag to indicate this is a call-back
        code_confirmed: '' // Add code_confirmed here
      }))
      
      // Redirect to guest call page
      router.push(`/guest/call?room=${incomingCall.roomName}&token=${incomingCall.guestToken}&callId=${incomingCall.callId}`)
    }
  }

  const handleDeclineCall = () => {
    setIncomingCall(null)
  }

  const handleGuestInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setGuestFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleGuestCall = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Use guestId and fcmToken from localStorage (set on landing page)
      const storedGuestId = localStorage.getItem('guestId') || `guest-${Date.now()}`
      const guestDevice = localStorage.getItem('guestDevice')
      let fcmToken = ''
      let deviceType = detectDeviceType()
      if (guestDevice) {
        try {
          const parsed = JSON.parse(guestDevice)
          fcmToken = parsed.fcmToken || ''
          deviceType = parsed.deviceType || deviceType
        } catch {}
      }
      // If no fcmToken, fallback to getFCMToken
      if (!fcmToken) {
        fcmToken = (await fcm.getFCMToken()) ?? ''
      }
      const callId = `call-${Date.now()}`
      
      // Define the expected response type for the new backend format
      type CreateRoomResponse = {
        status: string;
        message: string;
        videoRoomInfo: {
          token: string;
          roomName: string;
          roomId: string;
          callId: string;
        };
        operatorInfo: {
          token: string;
          identity: string;
          availableCount: number;
        };
      };

      // Send guest info, FCM token, device type, AND code_confirmed to backend
      const response = await axiosInstance.post<CreateRoomResponse>('/online-checkin/create-video-room', {
        guestId: storedGuestId,
        guestInfo: {
          name: guestFormData.name,
          language: guestFormData.language,
          fcmToken,
          deviceType,
        },
        code_confirmed: guestFormData.code_confirmed // <-- Add this line
      });
      
      if (response.data && response.data.status === "success") {
        const { videoRoomInfo } = response.data;
        localStorage.setItem('guest_data', JSON.stringify({
          name: guestFormData.name,
          language: guestFormData.language,
          guestToken: videoRoomInfo.token,
          roomName: videoRoomInfo.roomName,
          callId: videoRoomInfo.callId,
          fcmToken,
          deviceType,
          code_confirmed: guestFormData.code_confirmed // ensure this is saved
        }));
        
        // Always include code_confirmed in the URL, even if empty
        const urlParams = new URLSearchParams({
          room: videoRoomInfo.roomName,
          token: videoRoomInfo.token,
          callId: videoRoomInfo.callId,
          code_confirmed: guestFormData.code_confirmed || ""
        });
        
        router.push(`/guest/call?${urlParams.toString()}`);
      } else {
        setError('Failed to start call. Please try again.');
      }
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleStartNewCall = () => {
    setShowGuestForm(true)
    setError('')
  }

  const handleCancelCall = () => {
    setShowGuestForm(false)
    setError('')
    setGuestFormData({ name: '', language: 'en', code_confirmed: '' })
  }

  // Show incoming call popup if there's an incoming call
  if (incomingCall) {
    return (
      <div className="min-h-screen bg-gray-900 bg-opacity-75 flex items-center justify-center fixed inset-0 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4 animate-pulse">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 715 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">📞 Incoming Call!</h2>
            <p className="text-gray-600 mb-6">An operator is calling you back</p>
            
            <div className="space-y-3">
              <button
                onClick={handleJoinCall}
                className="w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 transition-colors font-bold text-lg"
              >
                🎥 Answer Call
              </button>
              
              <button
                onClick={handleDeclineCall}
                className="w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
              >
                ❌ Decline
              </button>
            </div>
            
            <p className="text-xs text-gray-500 mt-4">
              Call ID: {incomingCall.callId}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Show guest call form if requested
  if (showGuestForm) {
    return (
      <div className="min-h-screen w-full bg-gray-100 flex flex-col justify-center items-center sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">Start Video Call</h2>
            <p className="text-gray-600 mb-6 text-center">Connect with an operator instantly</p>
            
            <form onSubmit={handleGuestCall} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1">
                  Your Name (Optional)
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={guestFormData.name}
                  onChange={handleGuestInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your name"
                />
              </div>
              
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Language
                </label>
                <select
                  id="language"
                  name="language"
                  value={guestFormData.language}
                  onChange={handleGuestInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                  <option value="en">English</option>
                  <option value="ja">Japanese</option>
                  <option value="ko">Korean</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>

              <div>
                <label htmlFor="code_confirmed" className="block text-sm font-medium mb-1">
                  Reservation Code (Optional)
                </label>
                <input
                  id="code_confirmed"
                  name="code_confirmed"
                  type="text"
                  value={guestFormData.code_confirmed}
                  onChange={handleGuestInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter reservation code (optional)"
                />
              </div>
              {error && (
                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                  {error}
                </div>
              )}
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={handleCancelCall}
                  className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Connecting...
                    </div>
                  ) : (
                    'Start Call'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )  }  return (    <div className="w-full h-full bg-gray-100 flex items-center justify-center">      <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center sm:px-6 lg:px-8">        <div className="max-w-md w-full text-center">          <h1 className="text-3xl font-bold text-gray-900 mb-4">Do Video Call for Self-Checkin</h1>          <p className="text-gray-600 mb-8">Ready to call to operators</p>          <div className="bg-white rounded-lg shadow-md p-6 mb-6 flex flex-col items-center gap-4">            <img              src="/logo.png"              alt="Logo call Image"              className="w-1/2 h-1/2 "            />            <div className="flex items-center justify-center space-x-2 mb-4">              <div className={`w-3 h-3 rounded-full ${deviceRegistered ? 'bg-green-500' : 'bg-red-500'}`}></div>              <span className="text-sm text-gray-600">                {deviceRegistered ? 'Device registered' : 'Registration required'}              </span>
            </div>

            {/* Show notification requirement if not registered */}
            {!deviceRegistered && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">Notifications Required</p>
                    <p className="text-yellow-700">Please enable notifications to receive call-backs from operators.</p>
                  </div>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors"
                >
                  Retry Registration
                </button>
              </div>
            )}
          </div>
          
          <div className="flex flex-col space-y-3">
            <button
              onClick={handleStartNewCall}
              disabled={!deviceRegistered}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                deviceRegistered 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                  : 'bg-gray-400 text-gray-600 cursor-not-allowed'
              }`}
            >
              {deviceRegistered ? 'Start New Call' : 'Registration Required'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}