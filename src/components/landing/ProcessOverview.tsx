'use client'

import React from 'react'

const ProcessOverview: React.FC = () => {
  const steps = [
    { icon: '🔢', title: '1. Code', description: 'Enter confirmation' },
    { icon: '📷', title: '2. Documents', description: 'Sign & capture photos' },
    { icon: '📋', title: '3. Details', description: 'Personal information' },
    { icon: '🎥', title: '4. Verification', description: 'Call operator' }
  ]

  return (
    <div className="grid md:grid-cols-4 gap-4 mb-6">
      {steps.map((step, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm p-4 text-center">
          <div className={`w-10 h-10 ${
            index === 0 ? 'bg-blue-100' :
            index === 1 ? 'bg-orange-100' :
            index === 2 ? 'bg-purple-100' : 'bg-red-100'
          } rounded-full flex items-center justify-center mx-auto mb-2`}>
            <span className="text-lg">{step.icon}</span>
          </div>
          <h3 className="text-sm font-semibold mb-1">{step.title}</h3>
          <p className="text-gray-600 text-xs">{step.description}</p>
        </div>
      ))}
    </div>
  )
}

export default ProcessOverview
