"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { CallStatus, CallLanguage } from "@/types"
import { CallList } from "./call-list-item"
import { WarningAlert } from "./warning-alert"
import { DashboardControls } from "./dashboard-controls"

interface ActiveCall {
  id: string
  callLanguage: CallLanguage
  status: CallStatus
  guestJoinedAt?: string
  guestWaiting?: string
  operatorJoined?: string
  finishedAt?: string
  callDuration?: string
  listingInfo?: {
    confirmation?: string
    company?: string
    hostName?: string
    hostEmail?: string
    buildingName?: string
  }
}

export function CallsDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [displayCount, setDisplayCount] = useState(10)
  const [showNotificationSettings, setShowNotificationSettings] = useState(false)
  const [operatorId] = useState("operator-123") // This would come from auth
  const [activeCalls, setActiveCalls] = useState<ActiveCall[]>([
    {
      id: "19",
      callLanguage: "English",
      status: "No Answer",
      guestJoinedAt: "2025-07-02 15:47:59",
      guestWaiting: "0m 25s",
      operatorJoined: "-",
      finishedAt: "2025-07-02 15:48:24",
      callDuration: "0m 0s",
      listingInfo: {
        confirmation: "No Answer",
        company: "AirXpress",
        hostName: "IT department",
        hostEmail: "it@airxpress.jp",
        buildingName: "Testing building for IT"
      }
    },
    {
      id: "20",
      callLanguage: "Japanese",
      status: "Waiting",
      guestJoinedAt: "2025-07-02 16:15:30",
      guestWaiting: "2m 15s",
      operatorJoined: "-",
      finishedAt: "-",
      callDuration: "-",
      listingInfo: {
        confirmation: "Waiting",
        company: "TechCorp",
        hostName: "Reception",
        hostEmail: "reception@techcorp.jp",
        buildingName: "Main Office Building"
      }
    },
    {
      id: "21",
      callLanguage: "English",
      status: "Active",
      guestJoinedAt: "2025-07-02 16:20:00",
      guestWaiting: "0m 45s",
      operatorJoined: "2025-07-02 16:20:45",
      finishedAt: "-",
      callDuration: "3m 30s",
      listingInfo: {
        confirmation: "Active",
        company: "StartupHub",
        hostName: "Admin",
        hostEmail: "admin@startuphub.com",
        buildingName: "Innovation Center"
      }
    }
  ])

  const handleJoinCall = (callId: string) => {
    console.log("Joining call:", callId)
    // Update call status to active
    setActiveCalls(prev => 
      prev.map(call => 
        call.id === callId 
          ? { 
              ...call, 
              status: "Active" as CallStatus, 
              operatorJoined: new Date().toLocaleString() 
            }
          : call
      )
    )
    // Navigate to video call interface
    // router.push(`/call/${callId}`)
  }

  const handleEndCall = (callId: string) => {
    setActiveCalls(prev => 
      prev.map(call => 
        call.id === callId 
          ? { 
              ...call, 
              status: "Ended" as CallStatus, 
              finishedAt: new Date().toLocaleString() 
            }
          : call
      )
    )
  }

  // Filter calls based on search term
  const filteredCalls = activeCalls.filter(call => 
    call.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    call.callLanguage.toLowerCase().includes(searchTerm.toLowerCase()) ||
    call.listingInfo?.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    call.listingInfo?.hostName?.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, displayCount)

  return (
    <div className="container mx-auto p-6 space-y-6">
      <WarningAlert />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Call System Dashboard</h2>
          <p className="text-gray-600 mt-1">
            Active Calls: {activeCalls.filter(call => call.status === "Active").length} | 
            Waiting: {activeCalls.filter(call => call.status === "Waiting").length} | 
            Total: {activeCalls.length}
          </p>
        </div>
      </div>

      <DashboardControls
        displayCount={displayCount}
        setDisplayCount={setDisplayCount}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* Calls List */}
      <CallList
        calls={filteredCalls}
        onJoinCall={handleJoinCall}
        onEndCall={handleEndCall}
      />
    </div>
  )
}

export default CallsDashboard