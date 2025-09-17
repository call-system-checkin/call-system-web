'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axiosInstance from '@/libs/axios'
import { parseError } from "@/utils/error-handler"

interface OperatorSignupFormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
  department?: string
}

interface GuestSignupFormData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
  preferredLanguage: string
  companyName?: string
}

export default function SignupPage() {
  const router = useRouter()
  const [signupType, setSignupType] = useState<'operator' | 'guest'>('operator')
  const [operatorFormData, setOperatorFormData] = useState<OperatorSignupFormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    department: ''
  })
  const [guestFormData, setGuestFormData] = useState<GuestSignupFormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    preferredLanguage: 'en',
    companyName: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleOperatorInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
    setError('')

    if (!operatorFormData.fullName || !operatorFormData.email || !operatorFormData.password) {
      setError('Please fill in all required fields')
      return
    }

    if (operatorFormData.password !== operatorFormData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (operatorFormData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)

    try {
      console.log('🚀 Attempting operator signup...')
      
      const response = await axiosInstance.post('/api/auth/register/operator', {
        full_name: operatorFormData.fullName,
        email: operatorFormData.email,
        password: operatorFormData.password,
        phone: operatorFormData.phone,
        department: operatorFormData.department
      })

      const data = response.data as { success: boolean; message?: string }
      if (data.success) {
        console.log('✅ Operator signup successful')
        router.push('/login?message=Account created successfully. Please sign in.')
      } else {
        setError(data.message || 'Signup failed. Please try again.')
      }
    } catch (error: unknown) {
      console.error("❌ Operator signup error:", error)
      setError(parseError(error))
    } finally {
      setLoading(false)
    }
  }

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!guestFormData.fullName || !guestFormData.email || !guestFormData.password) {
      setError('Please fill in all required fields')
      return
    }

    if (guestFormData.password !== guestFormData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (guestFormData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)

    try {
      console.log('🚀 Attempting guest signup...')
      
      const response = await axiosInstance.post('/api/auth/register/guest', {
        full_name: guestFormData.fullName,
        email: guestFormData.email,
        password: guestFormData.password,
        phone: guestFormData.phone,
        preferred_language: guestFormData.preferredLanguage,
        company_name: guestFormData.companyName
      })
      const data = response.data as { success: boolean; message?: string }
      if (data.success) {
        console.log('✅ Guest signup successful')
        router.push('/login?message=Guest account created successfully. Please sign in.')
      } else {
        setError(data.message || 'Signup failed. Please try again.')
      }
    } catch (error: unknown) {
      console.error("❌ Guest signup error:", error)
      setError(parseError(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create Account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {signupType === 'operator' ? 'Join as an operator' : 'Create a guest account'}
        </p>
      </div>

      {/* Signup Type Selector */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex rounded-lg bg-gray-200 p-1">
          <button
            type="button"
            onClick={() => setSignupType('operator')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              signupType === 'operator'
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Operator Account
          </button>
          {/* <button
            type="button"
            onClick={() => setSignupType('guest')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              signupType === 'guest'
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Guest Account
          </button> */}
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {signupType === 'operator' ? (
            <form className="space-y-6" onSubmit={handleOperatorSubmit}>
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  value={operatorFormData.fullName}
                  onChange={handleOperatorInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={operatorFormData.email}
                  onChange={handleOperatorInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your email address"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={operatorFormData.phone}
                  onChange={handleOperatorInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your phone number"
                />
              </div>

              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                  Department
                </label>
                <select
                  id="department"
                  name="department"
                  value={operatorFormData.department}
                  onChange={handleOperatorInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="">Select Department</option>
                  <option value="customer-service">Customer Service</option>
                  <option value="technical-support">Technical Support</option>
                  <option value="sales">Sales</option>
                  <option value="management">Management</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password *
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
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={operatorFormData.confirmPassword}
                  onChange={handleOperatorInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Confirm your password"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Create Operator Account'}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleGuestSubmit}>
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  value={guestFormData.fullName}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={guestFormData.email}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your email address"
                />
              </div>

              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                  Company Name
                </label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  value={guestFormData.companyName}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your company name"
                />
              </div>

              <div>
                <label htmlFor="preferredLanguage" className="block text-sm font-medium text-gray-700">
                  Preferred Language *
                </label>
                <select
                  id="preferredLanguage"
                  name="preferredLanguage"
                  value={guestFormData.preferredLanguage}
                  onChange={handleGuestInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                  <option value="en">English</option>
                  <option value="ja">Japanese</option>
                  <option value="ko">Korean</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={guestFormData.phone}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your phone number"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={guestFormData.password}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Enter your password"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={guestFormData.confirmPassword}
                  onChange={handleGuestInputChange}
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  placeholder="Confirm your password"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Create Guest Account'}
                </button>
              </div>
            </form>
          )}

          {error && (
            <div className="mt-4 text-red-600 text-sm text-center">{error}</div>
          )}

          <div className="mt-6 text-center">
            <span className="text-sm text-gray-600">
              Already have an account?{' '}
              <a href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign in
              </a>
            </span>
          </div>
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
