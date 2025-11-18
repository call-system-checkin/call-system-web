"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFCM } from '@/hooks/use-fcm'
import axiosInstance from '@/libs/axios'
import { parseError } from "@/utils/error-handler"
import DigitalSignaturePad from '@/components/digital-verification/DigitalSignaturePad'
import PassportVerificationClean from '@/components/digital-verification/PassportVerification'

// Import new components
import RoomKeyDisplay from './RoomKeyDisplay'
import CodeInputModal from './CodeInputModal'
import ValidationLoader from './ValidationLoader'
import IncomingCallModal from './IncomingCallModal'
import DeviceStatusBanner from './DeviceStatusBanner'
import CheckInCompleteCard from './CheckInCompleteCard'
import QuickActionsCards from './QuickActionsCards'
import ProcessOverview from './ProcessOverview'
import InstructionsCard from './InstructionsCard'
import GuestCallForm from './GuestCallForm'
import NavigationBar from './NavigationBar'
import SuccessNotification from './SuccessNotification'
import SessionActions from './SessionActions'
import { detectDeviceType } from './utils'

export default function LandingPage() {
  const router = useRouter()
  const fcm = useFCM()
  const [deviceRegistered, setDeviceRegistered] = useState(false)
  const [guestId, setGuestId] = useState('')
  const [incomingCall, setIncomingCall] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [validatingCode, setValidatingCode] = useState(false)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [guestFormData, setGuestFormData] = useState({
    name: '',
    language: 'en',
    code_confirmed: '' // add this field
  })

  // Check-in process state
  const [checkInStep, setCheckInStep] = useState<'landing' | 'signature' | 'passport' | 'complete' | 'room-keys'>('landing')
  const [confirmationCode, setConfirmationCode] = useState('')
  const [showRoomKeys, setShowRoomKeys] = useState(false)
  const [showCodeInput, setShowCodeInput] = useState(false)
  const [codeInputValue, setCodeInputValue] = useState('')
  const [sessionTimeout, setSessionTimeout] = useState<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return

    // Load any existing completed check-in data
    const savedCheckInData = localStorage.getItem('checkin_complete')
    if (savedCheckInData) {
      try {
        const parsed = JSON.parse(savedCheckInData)
        setConfirmationCode(parsed.confirmationCode || '')
        setCheckInStep('complete')
        console.log('Loaded existing check-in data:', parsed)
      } catch (e) {
        console.warn('Failed to parse saved check-in data')
      }
    }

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
      localStorage.setItem('guest_data', JSON.stringify({
        name: 'Guest User',
        language: 'en',
        guestToken: incomingCall.guestToken,
        roomName: incomingCall.roomName,
        callId: incomingCall.callId,
        fcmToken: '',
        deviceType: detectDeviceType(),
        isCallBack: true,
        code_confirmed: ''
      }))
      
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

  const handleStartCheckIn = () => {
    setShowCodeInput(true)
    setCodeInputValue('')
  }

  const handleCodeSubmit = async () => {
    if (!codeInputValue.trim()) return

    const trimmedCode = codeInputValue.trim().toUpperCase()
    setShowCodeInput(false)
    setValidatingCode(true)

    try {
      console.log('[LandingPage] Validating confirmation code:', trimmedCode)
      
      const response = await axiosInstance.post<{
        status: string
        message: string
        data: any
      }>('/online-checkin/search_reservations', {
        code_confirmed: trimmedCode
      }, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key'
        }
      })
      
      console.log('[LandingPage] Validation response:', response.data)
      
      if (response.data && response.data.status === 'success') {
        setConfirmationCode(trimmedCode)
        setCheckInStep('signature')
        console.log('✅ Valid confirmation code, starting check-in')
      } else {
        alert(`❌ Invalid code "${trimmedCode}". Please check your reservation email and try again.`)
      }
    } catch (err: any) {
      console.error('[LandingPage] Error validating confirmation code:', err)
      alert(`❌ Invalid code "${trimmedCode}". Please check your reservation email and try again.`)
    } finally {
      setValidatingCode(false)
    }
  }

  const handleSignatureComplete = (success: boolean, message: string) => {
    if (success) {
      setCheckInStep('passport')
    } else {
      alert(`Signature failed: ${message}`)
    }
  }

  const [showSuccessNotification, setShowSuccessNotification] = useState(false)

  const handlePassportComplete = (success: boolean, message: string) => {
    if (success) {
      // Check if this is an additional guest or the first guest
      const existingData = localStorage.getItem('checkin_complete')
      let guestCount = 1
      
      if (existingData) {
        try {
          const parsed = JSON.parse(existingData)
          guestCount = (parsed.guestCount || 1) + 1
        } catch (e) {
          console.warn('Failed to parse existing check-in data')
        }
      }
      
      setCheckInStep('complete')
      localStorage.setItem('checkin_complete', JSON.stringify({
        confirmationCode,
        completedAt: new Date().toISOString(),
        guestCount,
        lastGuestAdded: new Date().toISOString()
      }))
      
      setShowSuccessNotification(true)
      console.log(`✅ Guest ${guestCount} verification completed for confirmation code: ${confirmationCode}`)
    } else {
      alert(`Passport verification failed: ${message}`)
    }
  }

  const handleGuestCall = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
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
      
      if (!fcmToken) {
        fcmToken = (await fcm.getFCMToken()) ?? ''
      }
      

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

      const response = await axiosInstance.post<CreateRoomResponse>('/online-checkin/create-video-room', {
        guestId: storedGuestId,
        guestInfo: {
          name: guestFormData.name,
          language: guestFormData.language,
          fcmToken,
          deviceType,
        },
        code_confirmed: guestFormData.code_confirmed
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
          code_confirmed: guestFormData.code_confirmed
        }));
        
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
    if (checkInStep === 'complete') {
      setShowGuestForm(true)
      setError('')
      setGuestFormData(prev => ({ ...prev, code_confirmed: confirmationCode }))
    } else {
      handleStartCheckIn()
    }
  }

  const handleCancelCall = () => {
    setShowGuestForm(false)
    setError('')
    setGuestFormData({ name: '', language: 'en', code_confirmed: '' })
  }

  // Auto-timeout: Reset session after 10 minutes on complete page
  useEffect(() => {
    if (checkInStep === 'complete') {
      console.log('[LandingPage] Starting 10-minute auto-reset timer')
      
      const timeout = setTimeout(() => {
        console.log('[LandingPage] ⏱️ Session timeout - auto-resetting for next guest')
        setCheckInStep('landing')
        setConfirmationCode('')
        localStorage.removeItem('checkin_complete')
        localStorage.removeItem('guest_checkin_data')
        alert('Session expired. Starting fresh for next guest.')
      }, 30 * 1000) // 10 minutes
      
      setSessionTimeout(timeout)
      
      return () => {
        if (timeout) {
          clearTimeout(timeout)
        }
      }
    } else {
      // Clear timeout if user navigates away from complete page
      if (sessionTimeout) {
        clearTimeout(sessionTimeout)
        setSessionTimeout(null)
      }
    }
  }, [checkInStep])

  const handleResetSession = () => {
    setCheckInStep('landing')
    setConfirmationCode('')
    localStorage.removeItem('checkin_complete')
    localStorage.removeItem('guest_checkin_data')
    console.log('✅ Session reset - ready for new reservation')
  }

  const handleAddGuest = () => {
    // Generate a new guestId for the additional guest
    const newGuestId = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`
    localStorage.setItem('guestId', newGuestId)
    setGuestId(newGuestId)
    
    // Keep the same confirmation code but start signature process for new guest
    console.log(`[LandingPage] Adding another guest with confirmation code: ${confirmationCode}, new guestId: ${newGuestId}`)
    setCheckInStep('signature')
  }

  // Show room keys if requested
  if (showRoomKeys && confirmationCode) {
    return (
      <RoomKeyDisplay 
        confirmationCode={confirmationCode}
        onClose={() => {
          // Reset everything for next guest
          setShowRoomKeys(false)
          setCheckInStep('landing')
          setConfirmationCode('')
          setShowGuestForm(false)
          setError('')
          setGuestFormData({ name: '', language: 'en', code_confirmed: '' })
          
          // Clear localStorage
          localStorage.removeItem('checkin_complete')
          localStorage.removeItem('guest_checkin_data')
          
          console.log('✅ Check-in session reset - ready for next guest')
        }}
      />
    )
  }

  // Show incoming call popup if there's an incoming call
  if (incomingCall) {
    return (
      <IncomingCallModal
        isOpen={true}
        callId={incomingCall.callId}
        onAnswer={handleJoinCall}
        onDecline={handleDeclineCall}
      />
    )
  }

  // Show digital signature step
  if (checkInStep === 'signature') {
    const isAddingGuest = localStorage.getItem('checkin_complete') !== null
    
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">
            {isAddingGuest ? 'Step 1: Digital Signature (Additional Guest)' : 'Step 1: Digital Signature'}
          </h2>
          <DigitalSignaturePad
            guestId={guestId}
            confirmationCode={confirmationCode}
            onSignatureComplete={handleSignatureComplete}
          />
          <button
            onClick={() => setCheckInStep(isAddingGuest ? 'complete' : 'landing')}
            className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  // Show passport verification step
  if (checkInStep === 'passport') {
    const isAddingGuest = localStorage.getItem('checkin_complete') !== null
    
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">
            {isAddingGuest ? 'Step 2: Passport & Selfie Verification (Additional Guest)' : 'Step 2: Passport & Selfie Verification'}
          </h2>
          <PassportVerificationClean
            guestId={guestId}
            confirmationCode={confirmationCode}
            onVerificationComplete={handlePassportComplete}
          />
          <button
            onClick={() => setCheckInStep('signature')}
            className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  // Show guest call form if requested
  if (showGuestForm) {
    return (
      <GuestCallForm
        formData={guestFormData}
        loading={loading}
        error={error}
        onChange={handleGuestInputChange}
        onSubmit={handleGuestCall}
        onCancel={handleCancelCall}
        isCodeReadOnly={checkInStep === 'complete'}
      />
    )
  }

  // Render modals and loaders
  if (showCodeInput || validatingCode) {
    return (
      <>
        <CodeInputModal
          isOpen={showCodeInput}
          value={codeInputValue}
          onChange={setCodeInputValue}
          onSubmit={handleCodeSubmit}
          onCancel={() => setShowCodeInput(false)}
        />
        <ValidationLoader isValidating={validatingCode} />
      </>
    )
  }

  // Show success notification
  if (showSuccessNotification) {
    return (
      <>
        <SuccessNotification
          isOpen={showSuccessNotification}
          title="✅ Check-In Complete!"
          message="Your check-in has been submitted successfully! Please call the operator for final verification to receive your room keys."
          onClose={() => setShowSuccessNotification(false)}
          autoCloseSeconds={5}
        />
        {checkInStep === 'complete' && (
          <div className="min-h-screen bg-gray-50">
            <NavigationBar
              deviceRegistered={deviceRegistered}
              checkInStep={checkInStep}
              onCallOperator={() => {
                if (checkInStep === 'complete') {
                  handleStartNewCall()
                } else {
                  setShowGuestForm(true)
                }
              }}
              onStartCheckIn={handleStartCheckIn}
            />
          </div>
        )}
      </>
    )
  }

  // Main landing page
  return (
    <div className="w-full bg-gradient-to-br from-blue-50 via-white to-indigo-100">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="w-full mx-auto px-4 py-4">
          <div className=" w-full flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Hotel Self Check-In</h1>
                <p className="text-sm text-gray-500">Digital Reception System</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                deviceRegistered 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {deviceRegistered ? '● Online' : '● Offline'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        {checkInStep !== 'complete' && (
          <div className="text-center mb-12">
            {/* <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div> */}
            {/* <h2 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Our Hotel</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Complete your check-in process quickly and securely. Get your room key in just a few simple steps.
            </p> */}
          </div>
        )}

        {/* Check-in Complete Section */}
        {checkInStep === 'complete' && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Check-In Submitted Successfully!</h2>
              <p className="text-lg text-gray-600 mb-6">Your reservation has been processed. Call the operator for final verification.</p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 inline-block">
                <p className="text-sm text-blue-600 font-medium mb-1">Your Confirmation Code</p>
                <p className="text-2xl font-bold text-blue-900">{confirmationCode}</p>
              </div>
            </div>
            
            <SessionActions
              confirmationCode={confirmationCode}
              onAddGuest={handleAddGuest}
              onNewSession={handleResetSession}
              onCallOperator={handleStartNewCall}
              onViewKeys={() => setShowRoomKeys(true)}
            />
          </div>
        )}

        {/* Main Action Cards */}
        {checkInStep === 'landing' && (
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Check-In Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Start Check-In</h3>
                <p className="text-gray-600 mb-6">
                  Have your confirmation code ready? Complete the self check-in process in 3 simple steps.
                </p>
                <button
                  onClick={handleStartCheckIn}
                  disabled={!deviceRegistered}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-colors ${
                    deviceRegistered 
                      ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {deviceRegistered ? '🏨 Begin Check-In' : '⚠️ Device Not Ready'}
                </button>
              </div>
            </div>

            {/* Call Operator Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Call Operator</h3>
                <p className="text-gray-600 mb-6">
                  Need assistance or want to speak with our reception team? Connect instantly via video call.
                </p>
                <button
                  onClick={() => setShowGuestForm(true)}
                  disabled={!deviceRegistered}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-colors ${
                    deviceRegistered 
                      ? 'bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {deviceRegistered ? '📞 Call Now' : '⚠️ Device Not Ready'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Process Overview */}
        {checkInStep === 'landing' && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">How It Works</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-blue-600">1</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Enter Confirmation Code</h4>
                <p className="text-sm text-gray-600">Input the code from your reservation email</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-blue-600">2</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Complete Verification</h4>
                <p className="text-sm text-gray-600">Digital signature and ID verification</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-green-600">3</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Call Operator</h4>
                <p className="text-sm text-gray-600">Video call to approve your check-in documents</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl font-bold text-yellow-600">4</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Get Your Keys</h4>
                <p className="text-sm text-gray-600">Receive room access after operator approval</p>
              </div>
            </div>
          </div>
        )}

        {/* Device Status Banner */}
        {!deviceRegistered && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-yellow-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-yellow-800 font-medium">Device Setup in Progress</p>
                <p className="text-yellow-700 text-sm">Please wait while we configure your device for notifications...</p>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-50 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Important Information</h4>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              Have your reservation confirmation code ready
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              A valid photo ID is required for verification
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              The entire process takes approximately 5-7 minutes
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              An operator will verify your identity before room access is granted
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}