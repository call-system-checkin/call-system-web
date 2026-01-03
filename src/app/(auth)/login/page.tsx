'use client'

import { OperatorLoginForm } from '@/components/auth/OperatorLoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Operator Sign In</h2>
        <p className="mt-2 text-center text-sm text-gray-600">Access the operator dashboard</p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <OperatorLoginForm />
          <div className="mt-4 text-center text-sm text-gray-600">
            <a href="/" className="font-medium text-indigo-600 hover:text-indigo-500">
              Back to landing page
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
//