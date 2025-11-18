'use client'

import React, { useState, useEffect } from 'react'
import DigitalSignaturePad from './DigitalSignaturePad'
import PassportVerification from './PassportVerification'
import { digitalSignatureService } from '@/services/digital-signature.service'

interface CheckInProcessProps {
  guestId?: string
  confirmationCode: string
  onProcessComplete?: (success: boolean, message: string) => void
  className?: string
}

interface CheckInStatus {
  hasDigitalSignature: boolean
  hasPassportVerification: boolean
  isCheckInComplete: boolean
  guestInfo?: any
  reservationInfo?: any
}

const CheckInProcess: React.FC<CheckInProcessProps> = ({
  guestId,
  confirmationCode,
  onProcessComplete,
  className = ''
}) => {
  const [currentStep, setCurrentStep] = useState<'loading' | 'signature' | 'passport' | 'complete'>('loading')
  const [status, setStatus] = useState<CheckInStatus | null>(null)
  const [error, setError] = useState<string>('')
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [isCompletingCheckIn, setIsCompletingCheckIn] = useState(false)
  const generatedGuestId = guestId || `guest-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`

  // Load confirmation status on component mount
  useEffect(() => {
    loadConfirmationStatus()
  }, [confirmationCode])

  const loadConfirmationStatus = async () => {
    try {
      const result = await digitalSignatureService.getConfirmationStatus(confirmationCode)
      
      if (result.success && result.data) {
        setStatus(result.data)
        
        if (result.data.isCheckInComplete) {
          setCurrentStep('complete')
          setSuccessMessage('Check-in already completed!')
        } else if (result.data.hasDigitalSignature && result.data.hasPassportVerification) {
          setCurrentStep('complete')
        } else if (result.data.hasDigitalSignature) {
          setCurrentStep('passport')
        } else {
          setCurrentStep('signature')
        }
      } else {
        setError(result.message || 'Failed to load confirmation status')
        setCurrentStep('signature') // Default to signature step
      }
    } catch (error) {
      console.error('Error loading status:', error)
      setError('Failed to load confirmation status')
      setCurrentStep('signature')
    }
  }

  const handleSignatureComplete = async (success: boolean, message: string) => {
    if (success) {
      setSuccessMessage(message)
      setError('')
      
      // Reload status to check next step
      await loadConfirmationStatus()
      
      // If passport verification is also needed, go to that step
      if (status && !status.hasPassportVerification) {
        setCurrentStep('passport')
      }
    } else {
      setError(message)
      setSuccessMessage('')
    }
  }

  const handlePassportComplete = async (success: boolean, message: string) => {
    if (success) {
      setSuccessMessage(message)
      setError('')
      
      // Reload status to check if check-in can be completed
      await loadConfirmationStatus()
      
      // Move to completion step
      setCurrentStep('complete')
    } else {
      setError(message)
      setSuccessMessage('')
    }
  }

  const completeCheckIn = async () => {
    setIsCompletingCheckIn(true)
    setError('')
    
    try {
      const result = await digitalSignatureService.completeCheckIn(confirmationCode, {
        guestId: generatedGuestId,
        completedVia: 'digital-verification'
      })
      
      if (result.success) {
        setSuccessMessage(result.message)
        onProcessComplete?.(true, result.message)
        
        // Reload final status
        await loadConfirmationStatus()
      } else {
        setError(result.message)
        onProcessComplete?.(false, result.message)
      }
    } catch (error) {
      const errorMessage = 'Failed to complete check-in process'
      setError(errorMessage)
      onProcessComplete?.(false, errorMessage)
    } finally {
      setIsCompletingCheckIn(false)
    }
  }

  const resetProcess = () => {
    setCurrentStep('signature')
    setError('')
    setSuccessMessage('')
    loadConfirmationStatus()
  }

  if (currentStep === 'loading') {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading check-in status...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Progress Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Digital Check-In Process</h2>
          <span className="text-sm text-gray-500">Confirmation: {confirmationCode}</span>
        </div>
        
        {/* Progress Steps */}
        <div className="flex items-center space-x-4">
          {[
            { key: 'signature', label: 'Digital Signature', icon: '✍️' },
            { key: 'passport', label: 'ID Verification', icon: '📄' },
            { key: 'complete', label: 'Complete', icon: '✅' }
          ].map((step, index) => (
            <div key={step.key} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium ${
                currentStep === step.key 
                  ? 'bg-blue-600 text-white' 
                  : (status?.hasDigitalSignature && step.key === 'signature') ||
                    (status?.hasPassportVerification && step.key === 'passport') ||
                    (status?.isCheckInComplete && step.key === 'complete')
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                <span>{step.icon}</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{step.label}</p>
                <p className="text-xs text-gray-500">
                  {(status?.hasDigitalSignature && step.key === 'signature') ||
                   (status?.hasPassportVerification && step.key === 'passport') ||
                   (status?.isCheckInComplete && step.key === 'complete')
                    ? 'Completed' 
                    : currentStep === step.key 
                    ? 'In Progress' 
                    : 'Pending'}
                </p>
              </div>
              {index < 2 && (
                <div className={`w-16 h-0.5 mx-4 ${
                  index < (['signature', 'passport', 'complete'].indexOf(currentStep))
                    ? 'bg-green-600'
                    : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
        
        {/* Status Messages */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}
        
        {successMessage && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 rounded-lg p-3">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">{successMessage}</span>
            </div>
          </div>
        )}
      </div>

      {/* Current Step Content */}
      {currentStep === 'signature' && !status?.hasDigitalSignature && (
        <DigitalSignaturePad
          guestId={generatedGuestId}
          confirmationCode={confirmationCode}
          onSignatureComplete={handleSignatureComplete}
          agreementText={status?.reservationInfo?.terms_and_conditions}
        />
      )}

      {currentStep === 'passport' && !status?.hasPassportVerification && (
        <PassportVerification
          guestId={generatedGuestId}
          confirmationCode={confirmationCode}
          onVerificationComplete={handlePassportComplete}
        />
      )}

      {currentStep === 'complete' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center space-y-6">
            {status?.isCheckInComplete ? (
              <>
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Check-In Complete!</h3>
                  <p className="text-gray-600">Your digital check-in process has been completed successfully.</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-left">
                  <h4 className="font-medium text-gray-900 mb-2">Completed Steps:</h4>
                  <ul className="space-y-1 text-sm text-gray-600">
                    <li className="flex items-center">
                      <svg className="w-4 h-4 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Digital signature submitted
                    </li>
                    <li className="flex items-center">
                      <svg className="w-4 h-4 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Identity verification completed
                    </li>
                    <li className="flex items-center">
                      <svg className="w-4 h-4 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Check-in process finalized
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready to Complete Check-In</h3>
                  <p className="text-gray-600">All verification steps have been completed. Click below to finalize your check-in.</p>
                </div>
                <button
                  onClick={completeCheckIn}
                  disabled={isCompletingCheckIn}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCompletingCheckIn ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Completing Check-In...
                    </span>
                  ) : (
                    'Complete Check-In'
                  )}
                </button>
                <button
                  onClick={resetProcess}
                  className="ml-3 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
                >
                  Review Steps
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckInProcess