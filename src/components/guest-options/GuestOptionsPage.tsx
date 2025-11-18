'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckInProcess } from '@/components/digital-verification'

interface GuestOptionsPageProps {
  className?: string
}

const GuestOptionsPage: React.FC<GuestOptionsPageProps> = ({ className = '' }) => {
  const router = useRouter()
  const [selectedOption, setSelectedOption] = useState<'call' | 'checkin' | null>(null)
  const [guestData, setGuestData] = useState({
    name: '',
    confirmationCode: '',
    language: 'en'
  })
  const [showForm, setShowForm] = useState(false)

  const handleOptionSelect = (option: 'call' | 'checkin') => {
    setSelectedOption(option)
    setShowForm(true)
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!guestData.name || !guestData.confirmationCode) {
      alert('Please fill in all required fields')
      return
    }

    if (selectedOption === 'call') {
      // Direct call - redirect to existing call flow
      router.push(`/guest/call?name=${encodeURIComponent(guestData.name)}&code=${guestData.confirmationCode}&language=${guestData.language}`)
    } else if (selectedOption === 'checkin') {
      // Digital check-in first - show check-in process
      setShowForm(false)
    }
  }

  const handleCheckInComplete = (success: boolean, message: string) => {
    if (success) {
      // After successful check-in, offer to call or show completion
      alert('Check-in completed! You can now contact an operator if needed.')
      // Optionally redirect to call page
      // router.push(`/guest/call?name=${encodeURIComponent(guestData.name)}&code=${guestData.confirmationCode}&language=${guestData.language}`)
    } else {
      alert(`Check-in failed: ${message}`)
    }
  }

  const resetSelection = () => {
    setSelectedOption(null)
    setShowForm(false)
    setGuestData({ name: '', confirmationCode: '', language: 'en' })
  }

  // Show digital check-in process
  if (selectedOption === 'checkin' && !showForm && guestData.confirmationCode) {
    return (
      <div className={`min-h-screen bg-gray-50 p-4 ${className}`}>
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 text-center">
            <button
              onClick={resetSelection}
              className="text-blue-600 hover:text-blue-700 mb-4"
            >
              ← Back to options
            </button>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Digital Check-in</h1>
            <p className="text-gray-600">Complete your check-in process digitally</p>
          </div>
          
          <CheckInProcess
            confirmationCode={guestData.confirmationCode}
            guestId={`guest-${Date.now()}`}
            onProcessComplete={handleCheckInComplete}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen bg-gray-50 flex items-center justify-center p-4 ${className}`}>
      <div className="max-w-4xl w-full">
        {!showForm ? (
          // Option Selection Screen
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome, Guest!</h1>
            <p className="text-lg text-gray-600 mb-8">How would you like to proceed?</p>
            
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Option 1: Direct Call */}
              <div 
                onClick={() => handleOptionSelect('call')}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-8 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-200"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21L6.54 10.738a10.959 10.959 0 006.718 6.718l1.351-3.684a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Call Operator Now</h3>
                  <p className="text-gray-600 mb-4">
                    Need immediate assistance? Connect directly with an operator for help with your reservation or any questions.
                  </p>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm text-blue-700">
                      <strong>Best for:</strong> Quick questions, urgent assistance, or if you prefer speaking with someone directly.
                    </p>
                  </div>
                </div>
              </div>

              {/* Option 2: Digital Check-in */}
              <div 
                onClick={() => handleOptionSelect('checkin')}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-8 cursor-pointer hover:shadow-lg hover:border-green-300 transition-all duration-200"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Digital Check-in</h3>
                  <p className="text-gray-600 mb-4">
                    Complete your check-in process online with digital document verification and signature.
                  </p>
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-sm text-green-700">
                      <strong>Best for:</strong> Contactless check-in, document verification, and completing all requirements digitally.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 text-sm text-gray-500">
              <p>Both options require your reservation confirmation code</p>
            </div>
          </div>
        ) : (
          // Guest Information Form
          <div className="max-w-md mx-auto bg-white rounded-lg shadow-md border border-gray-200 p-8">
            <div className="text-center mb-6">
              <button
                onClick={() => setShowForm(false)}
                className="text-blue-600 hover:text-blue-700 mb-4"
              >
                ← Back to options
              </button>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {selectedOption === 'call' ? 'Call Operator' : 'Digital Check-in'}
              </h2>
              <p className="text-gray-600">Please provide your information</p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={guestData.name}
                  onChange={(e) => setGuestData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirmation Code *
                </label>
                <input
                  type="text"
                  value={guestData.confirmationCode}
                  onChange={(e) => setGuestData(prev => ({ ...prev, confirmationCode: e.target.value.toUpperCase() }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your reservation code"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Language
                </label>
                <select
                  value={guestData.language}
                  onChange={(e) => setGuestData(prev => ({ ...prev, language: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="en">English</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                  <option value="de">German</option>
                </select>
              </div>

              <button
                type="submit"
                className={`w-full text-white px-4 py-3 rounded-lg font-medium transition-colors ${
                  selectedOption === 'call' 
                    ? 'bg-blue-600 hover:bg-blue-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {selectedOption === 'call' ? 'Start Video Call' : 'Begin Digital Check-in'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default GuestOptionsPage