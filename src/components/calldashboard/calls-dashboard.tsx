"use client"

import { useEffect, useState } from "react"
import { CallList } from "./call-list-item"
// import DashboardControls from "./dashboard-controls"
import axiosInstance from '@/libs/axios'; // Make sure this import exists

// Extend the Window interface to include testIncomingCall
declare global {
  interface Window {
    testIncomingCall?: () => void
  }
}

type CallStatus =
  | "No Answer"
  | "Cancelled by Guest"
  | "Active"
  | "Connected"
  | "Waiting"
  | "Ended"

type CallLanguage =
  | "English"
  | "Japanese"
  | "Korean"
  | "Chinese"
  | "Spanish"
  | "French"
  | "German"
  | "Italian"
  | "Portuguese"
  | "Russian"
  | "Arabic"
  | "Hindi"
  | "Thai"
  | "Vietnamese"
  | "Other"

interface IncomingCall {
  callId: string
  operatorId: string
  timestamp: string
  language?: string
  roomName?: string // Add roomName if available
}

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

export default function CallsDashboard() {
  const [calls] = useState<ActiveCall[]>([])
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null)
  const [] = useState(10)
  const [] = useState('')

  useEffect(() => {
    console.log('[CallsDashboard] Component mounted, setting up event listeners...')

    // Listen for custom events (for foreground messages)
    const handleCustomEvent = (event: CustomEvent) => {
      console.log('[CallsDashboard] Received custom event:', event.detail)
      setIncomingCall({
        callId: event.detail.callId,
        operatorId: event.detail.operatorId,
        timestamp: event.detail.timestamp,
        language: event.detail.language || 'en',
        roomName: event.detail.roomName // <-- Add this line
      })
    }

    // Listen for messages from the service worker
    const handleMessage = (event: MessageEvent) => {
      console.log('[CallsDashboard] Received service worker message:', event.data)
      if (event.data && event.data.type === 'INCOMING_CALL') {
        console.log('📞 Incoming call received from service worker:', event.data.payload)
        setIncomingCall({
          callId: event.data.payload.callId,
          operatorId: event.data.payload.operatorId,
          timestamp: event.data.payload.timestamp,
          language: event.data.payload.language || 'en',
          roomName: event.data.payload.roomName // <-- Add this line
        })
      }
    }

    // Add event listeners to both window and document for better coverage
    window.addEventListener('incoming-call', handleCustomEvent as EventListener)
    document.addEventListener('incoming-call', handleCustomEvent as EventListener)

    // Service worker message listener
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleMessage)

      // Register service worker if not already registered
      navigator.serviceWorker.register('/firebase-messaging-sw.js')
        .then((registration) => {
          console.log('[CallsDashboard] Service Worker registered:', registration)
        })
        .catch((error) => {
          console.error('[CallsDashboard] Service Worker registration failed:', error)
        })

      // Also listen for when service worker becomes ready
      navigator.serviceWorker.ready.then((registration) => {
        console.log('[CallsDashboard] Service Worker is ready:', registration)
      })
    }

    // Add a test function for debugging (only in development)
    // if (process.env.NODE_ENV === 'development') {
    //   const testEventListener = () => {
    //     console.log('[CallsDashboard] Test function called - simulating incoming call')
    //     setIncomingCall({
    //       callId: 'test-call-' + Date.now(),
    //       operatorId: '686cb048a45f2be742a65f07',
    //       timestamp: new Date().toISOString(),
    //       language: 'en'
    //     })
    //   }
    //   window.testIncomingCall = testEventListener
    // }

    // Cleanup function
    return () => {
      console.log('[CallsDashboard] Component unmounting, cleaning up event listeners...')
      window.removeEventListener('incoming-call', handleCustomEvent as EventListener)
      document.removeEventListener('incoming-call', handleCustomEvent as EventListener)
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleMessage)
      }
    }
  }, [])

  interface JoinRoomResponse {
    success: boolean;
    token: string;
    [key: string]: any;
  }

  const handleJoinCall = async (callId: string, roomName?: string) => {
    console.log('Joining call with ID:', callId, 'Room name:', roomName);
    if (!roomName || roomName === 'undefined') {
      alert('Room name is missing. Cannot join call.');
      return;
    }

    // Get operator identity (from localStorage or context)
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const operatorIdentity = user.id || user.email || 'operator';

    try {
      // Request Twilio access token from backend
      const response = await axiosInstance.post<JoinRoomResponse>('/rooms/join', {
        roomName,
        identity: operatorIdentity,
        userType: 'operator'
      });
      if (response.data && response.data.success && response.data.token) {
        // Redirect to video call page with token and room info
        window.location.href = `/home/call?room=${roomName}&token=${response.data.token}&callId=${callId}`;
      } else {
        alert('Failed to get access token for room.');
      }
    } catch (err) {
      alert('Error joining room: ' + (typeof err === 'object' && err !== null && 'message' in err ? (err as any).message : 'Unknown error'));
    }

    // Clear incoming call after joining
    if (incomingCall && incomingCall.callId === callId) {
      setIncomingCall(null)
    }
  }

  const handleEndCall = (callId: string) => {
    console.log('Ending call:', callId)
    // Clear incoming call
    if (incomingCall && incomingCall.callId === callId) {
      setIncomingCall(null)
    }
    // Add logic to end the call if needed
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Call Dashboard</h1>
      {/* <DashboardControls
        displayCount={displayCount}
        setDisplayCount={setDisplayCount}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      /> */}

      <CallList
        calls={calls}
        onJoinCall={handleJoinCall}
        onEndCall={handleEndCall}
      />
      <div className="flex justify-between items-center">

        <div className="flex items-center gap-4">
          {/* <div className="text-sm text-gray-500">
            Active Calls: {calls.length}
            {incomingCall && <span className="ml-2 text-red-600 font-medium animate-pulse">• Incoming Call</span>}
          </div> */}
          {/* Test Button only in development */}
          {/* {process.env.NODE_ENV === 'development' && (
            <button
              onClick={() => {
                console.log('[CallsDashboard] Test button clicked')
                setIncomingCall({
                  callId: 'test-call-' + Date.now(),
                  operatorId: '686cb048a45f2be742a65f07',
                  timestamp: new Date().toISOString(),
                  language: 'en'
                })
              }}
              className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
            >
              Test Incoming Call
            </button>
          )} */}
        </div>
      </div>

      {/* Incoming Call Alert */}
      {incomingCall && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 p-6 rounded-lg shadow-lg animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center animate-bounce">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-xl font-bold text-blue-900">
                  📞 Incoming Call
                </h3>
                <div className="mt-2 text-sm text-blue-700 space-y-1">
                  <p><strong>Call ID:</strong> {incomingCall.callId}</p>
                  <p><strong>Language:</strong> {incomingCall.language}</p>
                  <p><strong>Time:</strong> {new Date(incomingCall.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => handleJoinCall(incomingCall.callId, incomingCall.roomName)}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 font-medium text-lg"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                Join Call
              </button>
              <button
                onClick={() => handleEndCall(incomingCall.callId)}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 font-medium text-lg"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Decline
              </button>
            </div>
          </div>
        </div>
      )}




    </div>
  )
}