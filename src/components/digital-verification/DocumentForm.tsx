'use client'

import React from 'react'

export interface DocumentInfo {
  documentNumber: string
  fullName: string
  nationality: string
  dateOfBirth: string
  expiryDate: string
  gender: string
  age: string
  occupation: string
  phone: string
  address: string
  country: string
  previousStay: string
  nextStay: string
}

interface DocumentFormProps {
  documentInfo: DocumentInfo
  onChange: (field: keyof DocumentInfo, value: string) => void
  onSubmit: () => void
  onBack?: () => void
  className?: string
}

const DocumentForm: React.FC<DocumentFormProps> = ({
  documentInfo,
  onChange,
  onSubmit,
  onBack,
  className = ''
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Log the current state before submit
    console.log('[DocumentForm] Submitting with data:', {
      phone: documentInfo.phone,
      documentNumber: documentInfo.documentNumber,
      previousStay: documentInfo.previousStay,
      nextStay: documentInfo.nextStay,
      address: documentInfo.address,
      fullName: documentInfo.fullName,
      age: documentInfo.age,
      occupation: documentInfo.occupation
    })
    
    onSubmit()
  }
  
  const handleFieldChange = (field: keyof DocumentInfo, value: string) => {
    console.log(`[DocumentForm] Field changed: ${field} = "${value}"`)
    onChange(field, value)
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Personal & Document Information</h3>
        <p className="text-sm text-gray-600 mb-4">Please fill in all required fields (*)</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Personal Information Section */}
          <div className="md:col-span-2 pt-4 border-t">
            <h4 className="font-medium text-gray-900 mb-3">Personal Information</h4>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              value={documentInfo.fullName}
              onChange={(e) => onChange('fullName', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="As shown on document"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Gender *
            </label>
            <select
              value={documentInfo.gender}
              onChange={(e) => onChange('gender', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Birth *
            </label>
            <input
              type="date"
              value={documentInfo.dateOfBirth}
              onChange={(e) => onChange('dateOfBirth', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Age *
            </label>
            <input
              type="number"
              value={documentInfo.age}
              onChange={(e) => onChange('age', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your age"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Occupation
            </label>
            <input
              type="text"
              value={documentInfo.occupation}
              onChange={(e) => onChange('occupation', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your occupation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={documentInfo.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="+1 234 567 8900"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              value={documentInfo.address}
              onChange={(e) => onChange('address', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your address"
            />
          </div>

          {/* Document Information Section */}
          <div className="md:col-span-2 pt-4 border-t">
            <h4 className="font-medium text-gray-900 mb-3">Document Information</h4>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Passport/ID Number
            </label>
            <input
              type="text"
              value={documentInfo.documentNumber}
              onChange={(e) => handleFieldChange('documentNumber', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter passport/ID number"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nationality *
            </label>
            <input
              type="text"
              value={documentInfo.nationality}
              onChange={(e) => onChange('nationality', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter nationality"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country of Passport *
            </label>
            <input
              type="text"
              value={documentInfo.country}
              onChange={(e) => onChange('country', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Country of passport"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Document Expiry Date *
            </label>
            <input
              type="date"
              value={documentInfo.expiryDate}
              onChange={(e) => onChange('expiryDate', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Travel Information Section */}
          <div className="md:col-span-2 pt-4 border-t">
            <h4 className="font-medium text-gray-900 mb-3">Travel Information</h4>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Previous Stay Location
            </label>
            <input
              type="text"
              value={documentInfo.previousStay}
              onChange={(e) => handleFieldChange('previousStay', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Previous hotel/location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Next Stay Location
            </label>
            <input
              type="text"
              value={documentInfo.nextStay}
              onChange={(e) => handleFieldChange('nextStay', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Next destination"
            />
          </div>
        </div>
        
        <div className="flex gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-medium"
            >
              ← Back
            </button>
          )}
          
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium"
          >
            Continue to Review →
          </button>
        </div>
      </form>
    </div>
  )
}

export default DocumentForm