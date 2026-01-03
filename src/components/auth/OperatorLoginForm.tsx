'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFCM } from '@/hooks/use-fcm'
import { useAuth } from '@/hooks/api/useAuth'

export function OperatorLoginForm() {
  const router = useRouter()
  const { loginOperator, loading } = useAuth()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const fcm = useFCM()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.email || !formData.password) return

    const fcmToken = await fcm.getFCMToken()
    const result = await loginOperator({
      email: formData.email,
      password: formData.password,
      fcmToken: fcmToken ?? undefined,
    })

    if (result.success && result.data?.tokens?.access_token) {
      localStorage.setItem('access_token', result.data.tokens.access_token)
      localStorage.setItem('refresh_token', result.data.tokens.refresh_token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      document.cookie = `access_token=${result.data.tokens.access_token}; path=/; max-age=3600`
      document.cookie = `refresh_token=${result.data.tokens.refresh_token}; path=/; max-age=86400`
      router.push('/home')
    }
  }

  return (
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
          onChange={handleChange}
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
          onChange={handleChange}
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
  )
}

