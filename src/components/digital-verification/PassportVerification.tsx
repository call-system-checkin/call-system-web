'use client'

import React, { useState, useEffect } from 'react'
import { digitalSignatureService, PassportVerificationData } from '@/services/digital-signature.service'
import CameraCapture from './CameraCapture'
import PhotoPreview from './PhotoPreview'
import DocumentForm, { DocumentInfo } from './DocumentForm'

interface PassportVerificationProps {
  guestId: string
  confirmationCode: string
  onVerificationComplete: (success: boolean, message: string) => void
  className?: string
}

type Step = 'passport' | 'passport-preview' | 'selfie' | 'selfie-preview' | 'form' | 'review'

const PassportVerificationClean: React.FC<PassportVerificationProps> = ({
  guestId,
  confirmationCode,
  onVerificationComplete,
  className = ''
}) => {
  const [passportImage, setPassportImage] = useState<string>('')
  const [selfieImage, setSelfieImage] = useState<string>('')
  const [documentInfo, setDocumentInfo] = useState<DocumentInfo>({
    documentNumber: '',
    fullName: '',
    nationality: '',
    dateOfBirth: '',
    expiryDate: '',
    gender: '',
    age: '',
    occupation: '',
    phone: '',
    address: '',
    country: '',
    previousStay: '',
    nextStay: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState<Step>('passport')

  // Cleanup: Stop any active cameras when component unmounts or step changes
  React.useEffect(() => {
    return () => {
      // Stop all media streams when component unmounts
      navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
        stream.getTracks().forEach(track => track.stop())
      }).catch(() => {})
    }
  }, [currentStep])

  // Add this effect to log step changes
  useEffect(() => {
    console.log('[PassportVerification] Current step changed to:', currentStep)
    console.log('[PassportVerification] documentInfo at this step:', documentInfo)
  }, [currentStep, documentInfo])

  const handlePassportCapture = (imageBase64: string) => {
    console.log('[PassportVerification] Passport photo captured, showing preview')
    setPassportImage(imageBase64)
    setCurrentStep('passport-preview')
  }

  const handlePassportConfirm = () => {
    console.log('[PassportVerification] Passport confirmed, moving to selfie')
    setCurrentStep('selfie')
  }

  const handlePassportRetake = () => {
    console.log('[PassportVerification] Retaking passport photo')
    setPassportImage('')
    setCurrentStep('passport')
  }

  const handleSelfieCapture = (imageBase64: string) => {
    console.log('[PassportVerification] Selfie captured, showing preview')
    setSelfieImage(imageBase64)
    setCurrentStep('selfie-preview')
  }

  const handleSelfieConfirm = () => {
    console.log('[PassportVerification] Selfie confirmed, moving to form')
    setCurrentStep('form')
  }

  const handleSelfieRetake = () => {
    console.log('[PassportVerification] Retaking selfie')
    setSelfieImage('')
    setCurrentStep('selfie')
  }

  const handleDocumentInfoChange = (field: keyof DocumentInfo, value: string) => {
    setDocumentInfo(prev => ({ ...prev, [field]: value }))
  }

  const handleFormSubmit = () => {
    setCurrentStep('review')
  }

  const handleFinalSubmit = async () => {
    const validation = digitalSignatureService.validatePassportData(passportImage, selfieImage)
    if (!validation.isValid) {
      onVerificationComplete(false, validation.errors.join(', '))
      return
    }

    setIsSubmitting(true)

    try {
      // ensure age is a number (or undefined) because the backend type expects number
      let ageNumber: number | undefined = undefined
      if (documentInfo.age !== '') {
        const parsedAge = Number(documentInfo.age)
        if (!Number.isNaN(parsedAge)) {
          ageNumber = parsedAge
        }
      }

      const verificationData: PassportVerificationData = {
        guestId,
        confirmationCode,
        passportImageBase64: passportImage,
        selfieImageBase64: selfieImage,
        passportInfo: {
          ...documentInfo,
          age: ageNumber
        },
        timestamp: new Date().toISOString()
      }

      const result = await digitalSignatureService.submitPassportVerification(verificationData)
      onVerificationComplete(result.success, result.message)
    } catch (error) {
      console.error('Error submitting verification:', error)
      onVerificationComplete(false, 'Failed to submit verification. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStepNumber = (step: Step): number => {
    if (step.startsWith('passport')) return 1
    if (step.startsWith('selfie')) return 2
    if (step === 'form') return 3
    return 4
  }

  const currentStepNumber = getStepNumber(currentStep)

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          {['Passport', 'Selfie', 'Info', 'Review'].map((label, index) => (
            <div key={label} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStepNumber === index + 1 ? 'bg-blue-600 text-white' 
                : index + 1 < currentStepNumber ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-600'
              }`}>
                {index + 1}
              </div>
              {index < 3 && (
                <div className={`w-12 h-0.5 ${index + 1 < currentStepNumber ? 'bg-green-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {currentStep === 'passport' && (
          <CameraCapture
            onCapture={handlePassportCapture}
            onCancel={() => onVerificationComplete(false, 'Passport capture cancelled')}
            title="Take Photo of Your Passport/ID"
            instruction="Hold your passport or ID document in front of the camera"
          />
        )}

        {currentStep === 'passport-preview' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Review Passport Photo</h3>
            <p className="text-sm text-gray-600">Make sure your ID/Passport is clear and readable</p>
            
            <div className="flex justify-center">
              <img 
                src={passportImage} 
                alt="Passport Preview" 
                className="max-w-md w-full rounded-lg border-2 border-gray-300 shadow-lg"
              />
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>✓ Check:</strong> Is the text clear and readable? All corners visible?
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handlePassportRetake}
                className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 font-medium"
              >
                📸 Retake Photo
              </button>
              <button
                onClick={handlePassportConfirm}
                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
              >
                ✓ Photo Looks Good
              </button>
            </div>
          </div>
        )}

        {currentStep === 'selfie' && (
          <CameraCapture
            onCapture={handleSelfieCapture}
            onCancel={() => setCurrentStep('passport-preview')}
            title="Take a Selfie"
            instruction="Position your face clearly in the camera"
          />
        )}

        {currentStep === 'selfie-preview' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Review Selfie Photo</h3>
            <p className="text-sm text-gray-600">Make sure your face is clear and well-lit</p>
            
            <div className="flex justify-center">
              <img 
                src={selfieImage} 
                alt="Selfie Preview" 
                className="max-w-md w-full rounded-lg border-2 border-gray-300 shadow-lg"
              />
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>✓ Check:</strong> Is your face clearly visible? Good lighting?
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleSelfieRetake}
                className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 font-medium"
              >
                📸 Retake Photo
              </button>
              <button
                onClick={handleSelfieConfirm}
                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
              >
                ✓ Photo Looks Good
              </button>
            </div>
          </div>
        )}

        {currentStep === 'form' && (
          <DocumentForm
            documentInfo={documentInfo}
            onChange={handleDocumentInfoChange}
            onSubmit={handleFormSubmit}
            onBack={() => setCurrentStep('selfie-preview')}
          />
        )}

        {currentStep === 'review' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Review & Submit</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Passport/ID</h4>
                <img src={passportImage} alt="Passport" className="w-full max-w-xs rounded-lg border" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Selfie</h4>
                <img src={selfieImage} alt="Selfie" className="w-full max-w-xs rounded-lg border" />
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Personal Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div><strong>Full Name:</strong> {documentInfo.fullName || 'N/A'}</div>
                <div><strong>Gender:</strong> {documentInfo.gender || 'N/A'}</div>
                <div><strong>Date of Birth:</strong> {documentInfo.dateOfBirth || 'N/A'}</div>
                <div><strong>Age:</strong> {documentInfo.age || 'N/A'}</div>
                <div><strong>Occupation:</strong> {documentInfo.occupation || 'N/A'}</div>
                <div><strong>Phone:</strong> {documentInfo.phone || 'N/A'}</div>
                <div className="md:col-span-2"><strong>Address:</strong> {documentInfo.address || 'N/A'}</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mt-4">
              <h4 className="font-medium text-gray-900 mb-3">Document Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div><strong>Passport/ID Number:</strong> {documentInfo.documentNumber || 'N/A'}</div>
                <div><strong>Nationality:</strong> {documentInfo.nationality || 'N/A'}</div>
                <div><strong>Country:</strong> {documentInfo.country || 'N/A'}</div>
                <div><strong>Expiry Date:</strong> {documentInfo.expiryDate || 'N/A'}</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mt-4">
              <h4 className="font-medium text-gray-900 mb-3">Travel Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div><strong>Previous Stay:</strong> {documentInfo.previousStay || 'N/A'}</div>
                <div><strong>Next Stay:</strong> {documentInfo.nextStay || 'N/A'}</div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentStep('form')}
                className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
                disabled={isSubmitting}
              >
                ← Back
              </button>
              
              <button
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : 'Submit Verification'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PassportVerificationClean