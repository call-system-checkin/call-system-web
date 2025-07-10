'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFCM } from '@/hooks/use-fcm'
import { apiClient } from '@/libs/axios'
import axiosInstance from '@/libs/axios'
import { parseError } from "@/utils/error-handler";

interface LoginFormData {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fcm = useFCM()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)

    try {
      // Get FCM token first
      console.log('🔄 Getting FCM token...')
      const fcmToken = await fcm.getFCMToken();
      console.log('🔑 FCM Token obtained:', fcmToken ? 'Success' : 'Failed')

      // Login request using Axios
      console.log('🚀 Attempting login...')
      const response = await apiClient.auth.loginOperator({
        email: formData.email,
        password: formData.password,
        fcmToken,
      });

      // Define the expected data shape
      type LoginResponse = {
        success: boolean
        code: number
        message: string
        data: {
          tokens: {
            access_token: string
            refresh_token: string
          }
          user: { id: string; [key: string]: any }
        }
      }
      const response_data = response.data as LoginResponse

      // Accept any 2xx status as success
      if (response.status >= 200 && response.status < 300 && response_data.success && response_data.data?.tokens?.access_token) {
        console.log('✅ Login successful, storing tokens...')
        
        // Store tokens
        localStorage.setItem('access_token', response_data.data.tokens.access_token)
        localStorage.setItem('refresh_token', response_data.data.tokens.refresh_token)
        localStorage.setItem('user', JSON.stringify(response_data.data.user))

        // Update FCM token if available
        if (fcmToken) {
          try {
            console.log('🔄 Updating FCM token...')
            // Use axiosInstance instead of fetch
            const fcmResponse = await axiosInstance.post('/auth/fcm-token', {
              fcm_token: fcmToken
            }, {
              headers: {
                'Authorization': `Bearer ${response_data.data.tokens.access_token}`
              }
            });
            
            if (fcmResponse.status >= 200 && fcmResponse.status < 300) {
              console.log('✅ FCM token updated successfully')
            } else {
              console.warn('⚠️ FCM token update failed:', fcmResponse.data)
            }
          } catch (fcmError) {
            console.warn('⚠️ FCM token update failed:', fcmError)
          }
        }

        // Redirect to home page after successful login
        console.log('🏠 Redirecting to /home...')
        router.push('/home')
      } else {
        // If not successful, show error
        setError(response_data.message || 'Login failed. Please check your credentials.')
      }
    } catch (error: unknown) {
      console.error("❌ Login error:", error);
      setError(parseError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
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
                value={formData.password}
                onChange={handleInputChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm text-center">{error}</div>
            )}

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
                Don't have an account?{' '}
                <a href="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
                  Sign up
                </a>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
