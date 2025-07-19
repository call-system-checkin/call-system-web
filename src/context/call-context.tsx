'use client'

import React, { createContext, useContext, useState } from "react"

interface CallContextType {
  callData: {
    callId: string
    operatorId: string
    timestamp: string
  } | null
  setCallData: (data: { callId: string; operatorId: string; timestamp: string } | null) => void
}

const CallContext = createContext<CallContextType | undefined>(undefined)

export const CallProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [callData, setCallData] = useState<CallContextType["callData"]>(null)

  return (
    <CallContext.Provider value={{ callData, setCallData }}>
      {children}
    </CallContext.Provider>
  )
}

export const useCallContext = (): CallContextType => {
  const context = useContext(CallContext)
  if (!context) {
    throw new Error("useCallContext must be used within a CallProvider")
  }
  return context
}
