'use client'

import { AlertTriangle } from "lucide-react"

export function WarningAlert() {
  return (
    <div className="border border-red-200 bg-red-50 rounded-lg shadow">
      <div className="pt-6 p-4">
        <div className=" gap-3 flex items-center">
            <div className="flex items-start gap-2">

          <div className="text-white bg-red-500 flex-col justify-center items-center rounded-full w-25 h-25 p-2 flex">
          <AlertTriangle className="w-8 h-8 text-white" />
            <p className="font-medium">Warning</p>
          </div>
            </div>
            <div className="flex flex-col gap-1 text-sm text-gray-700">
                <span>1. Allow microphone access in your browser settings.</span>
                <span>2. Allow camera access in your browser settings</span>
                <span>3. Allow popup window in your browser settings.</span>
            </div>
        </div>
      </div>
    </div>
  )
}

export default WarningAlert
