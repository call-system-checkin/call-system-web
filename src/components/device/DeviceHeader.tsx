import React from 'react'

export default function DeviceHeader() {
  return (
    <>
      <button className='flex fle-col mb-5'>
        <a
          href="/home"
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors"
        >
          <svg
            className={`w-6 h-6 transform transition-transform duration-200`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          <p>Back</p>
        </a>
      </button>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Registered Devices</h1>
        <p className="text-gray-600 mt-2">Manage all registered guest devices and their FCM tokens</p>
      </div>
    </>
  )
}
