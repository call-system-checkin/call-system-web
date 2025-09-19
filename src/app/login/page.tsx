'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFCM } from '@/hooks/use-fcm'
import { useAuth } from '@/hooks/api/useAuth'
import axiosInstance from '@/libs/axios'
import { parseError } from "@/utils/error-handler"

function detectDeviceType() {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'Android'
  if (/iPad|iPhone|iPod/.test(ua)) return 'iOS'
  if (/Win/.test(ua)) return 'Windows'
  if (/Mac/.test(ua)) return 'Mac'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Unknown'
}

export default function LoginPage() {
  const router = useRouter()
  const { loginOperator, loading, error } = useAuth()
  const [operatorFormData, setOperatorFormData] = useState({
    email: '',
    password: ''
  })
  const [guestFormData, setGuestFormData] = useState({
    name: '',
    language: 'en'
  })
  const [guestLoading, setGuestLoading] = useState(false)
  const [guestError, setGuestError] = useState('')

  const fcm = useFCM()

  const handleOperatorInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setOperatorFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleGuestInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setGuestFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleOperatorSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!operatorFormData.email || !operatorFormData.password) {
      return
    }

    try {
      const fcmToken = await fcm.getFCMToken()
      
      const result = await loginOperator({
        email: operatorFormData.email,
        password: operatorFormData.password,
        fcmToken: fcmToken ?? undefined,
      })

      if (result.success && result.data?.tokens?.access_token) {
        // Store in localStorage (primary) and cookies (backup)
        localStorage.setItem('access_token', result.data.tokens.access_token)
        localStorage.setItem('refresh_token', result.data.tokens.refresh_token)
        localStorage.setItem('user', JSON.stringify(result.data.user))
        
        // Also store in cookies for axios interceptor compatibility
        document.cookie = `access_token=${result.data.tokens.access_token}; path=/; max-age=3600`
        document.cookie = `refresh_token=${result.data.tokens.refresh_token}; path=/; max-age=86400`
        
        console.log('✅ Tokens stored successfully:', {
          access_token: localStorage.getItem('access_token')?.substring(0, 20) + '...',
          refresh_token: localStorage.getItem('refresh_token')?.substring(0, 20) + '...',
          user: JSON.parse(localStorage.getItem('user') || '{}')
        });
        
        router.push('/home')
      }
    } catch (error) {
      console.error("Login error:", error)
    }
  }

  const handleGuestCall = async (e: React.FormEvent) => {
    e.preventDefault()
    setGuestError('')
    setGuestLoading(true)

    try {
      // Use guestId and fcmToken from localStorage (set on landing page)
      const guestId = localStorage.getItem('guestId') || `guest-${Date.now()}`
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
      // Define the expected response type for guest call
      type GuestCallResponse = {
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

      // Send guest info, FCM token, and device type to backend
      const response = await axiosInstance.post<GuestCallResponse>('/online-checkin/create-video-room', {
        guestId,
        guestInfo: {
          name: guestFormData.name,
          language: guestFormData.language,
          fcmToken,
          deviceType,
        }
      })
      if (response.data && response.data.status === "success") {
        const { videoRoomInfo } = response.data
        localStorage.setItem('guest_data', JSON.stringify({
          name: guestFormData.name,
          language: guestFormData.language,
          guestToken: videoRoomInfo.token,
          roomName: videoRoomInfo.roomName,
          callId: videoRoomInfo.callId,
          fcmToken,
          deviceType,
        }))
        router.push(`/guest/call?room=${videoRoomInfo.roomName}&token=${videoRoomInfo.token}&callId=${videoRoomInfo.callId}`)
      } else {
        setGuestError('Failed to start call. Please try again.')
      }
    } catch (err) {
      setGuestError(parseError(err))
    } finally {
      setGuestLoading(false)
    }
  }

  const [loginType, setLoginType] = useState<'operator' | 'guest'>('operator');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Operator Sign In
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Access the operator dashboard
        </p>
      </div>
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex rounded-lg bg-gray-200 p-1">
          <button
            type="button"
            onClick={() => setLoginType('operator')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              loginType === 'operator'
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Operator
          </button>
          {/* <button
            type="button"
            onClick={() => setLoginType('guest')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              loginType === 'guest'
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Guest
          </button> */}
        </div>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleOperatorSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={operatorFormData.email}
                onChange={handleOperatorInputChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={operatorFormData.password}
                onChange={handleOperatorInputChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Enter your password"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
            <div className="text-center">
              <span className="text-sm text-gray-600">
                Don&apos;t have an account?{' '}
                <a href="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
                  Sign up
                </a>
              </span>
            </div>
          </form>
          {/* Guest flow: no sign up/sign in, just show call form */}
          {/* <form className="space-y-6" onSubmit={handleGuestCall}>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Your Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                // Not required
                value={guestFormData.name}
                onChange={handleGuestInputChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Enter your full name (optional)"
              />
            </div>
            <div>
              <label htmlFor="language" className="block text-sm font-medium text-gray-700">
                Preferred Language
              </label>
              <select
                id="language"
                name="language"
                value={guestFormData.language}
                onChange={handleGuestInputChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              >
                <option value="en">English</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
            <div>
              <button
                type="submit"
                disabled={guestLoading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
              >
                {guestLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Connecting...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7 4a3 3 0 116 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 715 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                    </svg>
                    Start Video Call
                  </div>
                )}
              </button>
            </div>
            {guestError && (
              <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {guestError}
                </div>
              </div>
            )}
          </form> */}
                    <div className="mt-2 text-center">
            <span className="text-sm text-gray-600">
              <a href="/" className="font-medium text-green-600 hover:text-green-500">
                Back to landing page
              </a>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

//               <div>
//                 <label htmlFor="language" className="block text-sm font-medium text-gray-700">
//                   Preferred Language
//                 </label>
//                 <select
//                   id="language"
//                   name="language"
//                   value={guestFormData.language}
//                   onChange={handleGuestInputChange}
//                   className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
//                 >
//                   <option value="en">English</option>
//                   <option value="ja">Japanese</option>
//                   <option value="ko">Korean</option>
//                   <option value="zh">Chinese</option>
//                 </select>
//               </div>

//               <div>
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
//                 >
//                   {loading ? (
//                     <div className="flex items-center">
//                       <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                       Connecting...
//                     </div>
//                   ) : (
//                     <div className="flex items-center">
//                       <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
//                         <path fillRule="evenodd" d="M7 4a3 3 0 116 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 715 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
//                       </svg>
//                       Start Video Call
//                     </div>
//                   )}
//                 </button>
//               </div>

//               <div className="text-center">
//                 <p className="text-xs text-gray-500">
//                   🔒 No account required • 📞 Instant connection • 🌍 Multi-language support
//                 </p>
//                 <p className="text-xs text-gray-400 mt-1">
//                   By clicking &quot;Start Video Call&quot;, you agree to connect with our support team
//                 </p>
//               </div>
//             </form>
//           )}

//           {error && (
//             <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
//               <div className="flex items-center">
//                 <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
//                   <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
//                 </svg>
//                 {error}
//               </div>
//             </div>
//           )}

//           <div className="mt-6 text-center">
//             <span className="text-sm text-gray-600">
//               {loginType === 'operator' ? (
//                 <>
//                   Don&nbsp;t have an account?{' '}
//                   <a href="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
//                     Sign up
//                   </a>
//                 </>
//               ) : (
//                 <>
//                   Need operator access?{' '}
//                   <button 
//                     type="button"
//                     onClick={() => setLoginType('operator')}
//                     className="font-medium text-indigo-600 hover:text-indigo-500"
//                   >
//                     Operator Login
//                   </button>
//                 </>
//               )}
//             </span>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
//