'use client'

import React from 'react'

const InstructionsCard: React.FC = () => {
  const instructions = [
    'Enter your reservation confirmation code to begin',
    'Complete digital signature and capture your ID/passport and selfie',
    'Fill in your personal details including passport information',
    'Call an operator who will verify your information and provide your room key'
  ]

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <h3 className="text-lg font-semibold mb-4">How Self Check-In Works:</h3>
      <ul className="space-y-2 text-gray-600">
        {instructions.map((instruction, index) => (
          <li key={index} className="flex items-start">
            <span className="text-green-600 mr-2">{index + 1}.</span>
            {instruction}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default InstructionsCard
