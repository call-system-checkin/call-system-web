"use client"

import { useEffect, useState, useRef } from "react"
import { CallList } from "./call-list-item"
// import DashboardControls from "./dashboard-controls"
import axiosInstance from '@/libs/axios'; // Make sure this import exists
import CallHistory from "../callHistory/callHistory"; // <-- Add this import
import DevicePage from "../device/page";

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

interface GuestInfo {
  guestId: string
  fcmToken: string
  deviceType?: string
  // browser?: string
}

interface CallHistoryItem {
  _id: string
  callId: string
  guestId: string
  operatorId: string
  startedAt: string
  endedAt?: string
  status: string
  guestDeviceType?: string
  guestFcmToken?: string
}

interface CallBackGuestInfo {
  callId: string; // Add callId as required field
  guestId: string;
  fcmToken: string;
  deviceType?: string;
}

export default function CallsDashboard() {
  const [calls] = useState<ActiveCall[]>([])
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null)
  const [guestInfo, setGuestInfo] = useState<GuestInfo | null>(null);
  const [callHistory, setCallHistory] = useState<CallHistoryItem[]>([]);
  const [callBackGuestInfo, setCallBackGuestInfo] = useState<CallBackGuestInfo | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false); // Add loading state
  const [hasMoreHistory, setHasMoreHistory] = useState(true); // Add state to track if more data available
  const [hasPreviousHistory, setHasPreviousHistory] = useState(false); // Add this
  const [currentPage, setCurrentPage] = useState(1); // Add this
  const [historySkip, setHistorySkip] = useState(0); // Track current skip count
  const historyTake = 10; // Keep take size constant
  const [] = useState('')
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
      const response = await axiosInstance.post<JoinRoomResponse>('/online-checkin/join', {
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
  useEffect(() => {
    // Load incoming call from localStorage on mount
    const savedCall = localStorage.getItem('incomingCall');
    if (savedCall) {
      setIncomingCall(JSON.parse(savedCall));
    }
  }, []);
  useEffect(() => {
    // Save incoming call to localStorage
    if (incomingCall) {
      localStorage.setItem('incomingCall', JSON.stringify(incomingCall));
    } else {
      localStorage.removeItem('incomingCall');
    }
  }, [incomingCall]);

  useEffect(() => {
    if (incomingCall && audioRef.current) {
      // Play sound when incoming call appears
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => { });
    }
    // Optionally, pause sound when incomingCall is cleared
    if (!incomingCall && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [incomingCall]);

  useEffect(() => {
    // Fetch guest info when incomingCall changes
    if (incomingCall?.callId) {
      axiosInstance.get<{ success: boolean; guestInfo?: GuestInfo }>(`/online-checkin/guest-info/${incomingCall.callId}`)
        .then(res => {
          if (res.data && res.data.success) {
            setGuestInfo(res.data.guestInfo ?? null);
          } else {
            setGuestInfo(null);
          }
        })
        .catch(() => setGuestInfo(null));
    } else {
      setGuestInfo(null);
    }
  }, [incomingCall]);

  // Fetch call history only once on mount
  useEffect(() => {
    fetchHistory(0, historyTake, true, 1); // true means initial load, 1 is page number
  }, []); // <-- run only once on mount

  const fetchHistory = async (skip: number, take: number, isInitialLoad: boolean = false, page: number = 1) => {
    setHistoryLoading(true);
    try {
      const response = await axiosInstance.get(`/online-checkin/history?take=${take}&skip=${skip}`);
      console.log('[CallHistory] Response type:', typeof response.data, response.data);
      
      // If response is a string, it's not JSON
      if (typeof response.data === 'string') {
        console.error('API returned string, not JSON. Check backend and ngrok setup.');
        if (isInitialLoad) setCallHistory([]);
        return;
      }
      
      const data = response.data as { success: boolean; history: CallHistoryItem[] };
      if (data.success && Array.isArray(data.history)) {
        if (isInitialLoad) {
          // Initial load - replace all data
          setCallHistory(data.history);
        } else {
          // Load more - replace all data with new page
          setCallHistory(data.history);
        }
        
        // Update pagination states
        setHasMoreHistory(data.history.length === take);
        setHasPreviousHistory(page > 1);
        setCurrentPage(page);
        setHistorySkip(skip);
      } else {
        if (isInitialLoad) setCallHistory([]);
      }
    } catch (err) {
      console.error('Failed to fetch call history:', err);
      if (isInitialLoad) setCallHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleLoadMoreHistory = () => {
    if (!historyLoading && hasMoreHistory) {
      const nextPage = currentPage + 1;
      const nextSkip = (nextPage - 1) * historyTake;
      fetchHistory(nextSkip, historyTake, false, nextPage);
    }
  };

  const handleLoadPreviousHistory = () => {
    if (!historyLoading && hasPreviousHistory) {
      const prevPage = currentPage - 1;
      const prevSkip = Math.max(0, (prevPage - 1) * historyTake);
      fetchHistory(prevSkip, historyTake, false, prevPage);
    }
  };

  const handleCallBackFromHistory = (item: CallHistoryItem) => {
    if (item.guestFcmToken) {
      setCallBackGuestInfo({
        callId: item.callId, // Include callId
        guestId: item.guestId,
        fcmToken: item.guestFcmToken,
        deviceType: item.guestDeviceType,
      });
    } else {
      setCallBackGuestInfo(null);
      alert('No guest FCM token found for this call.');
    }
  };

  const handleCallBack = async () => {
    if (
      !callBackGuestInfo?.callId ||
      !callBackGuestInfo?.guestId
    ) {
      alert('Missing required fields for call back.');
      return;
    }
    
    const payload = {
      callId: callBackGuestInfo.callId,
      deviceId: callBackGuestInfo.guestId, // Use as deviceId
    };
    
    console.log('[CallBack] Using deviceId for call back:', payload);
    
    try {
      const response = await axiosInstance.post<{ success: boolean; roomName?: string; operatorToken?: string }>('/online-checkin/call-back', payload, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        }
      });
      
      console.log('[CallBack] Response:', response);

      // If operatorToken is missing, request it from backend before redirecting
      if (
        response.data?.success &&
        response.data.roomName &&
        !response.data.operatorToken
      ) {
        // Request operator token for the room
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const operatorIdentity = user.id || user.email || 'operator';
        const tokenRes = await axiosInstance.post<{ success: boolean; token: string }>('/online-checkin/join', {
          roomName: response.data.roomName,
          identity: operatorIdentity,
          userType: 'operator'
        });
        if (tokenRes.data?.success && tokenRes.data.token) {
          window.location.href = `/home/call?room=${response.data.roomName}&token=${tokenRes.data.token}&callId=${callBackGuestInfo.callId}`;
        } else {
          alert('Failed to get operator token for room.');
        }
        return;
      }

      // Redirect operator to the room if operatorToken is present
      if (
        response.data?.success &&
        response.data.roomName &&
        response.data.operatorToken
      ) {
        window.location.href = `/home/call?room=${response.data.roomName}&token=${response.data.operatorToken}&callId=${callBackGuestInfo.callId}`;
      } else {
        alert('Missing operator token in response. Cannot join room.');
      }
      
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to send call back notification.');
      console.error('[CallBack] Error:', err);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">In Comming Call</h1>

      {/* <CallList
        calls={calls}
        onJoinCall={handleJoinCall}
        onEndCall={handleEndCall}
      /> */}

      {/* Incoming Call Alert */}
      {incomingCall && (
        <>
          {/* Ringing sound */}
          <audio ref={audioRef} src="/ringtone.mp3" loop autoPlay style={{ display: 'none' }} />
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
            {/* Remove guestInfo and Call Back Guest button from here */}
          </div>
        </>
      )}

      {/* Call History Table */}
      <CallHistory
        callHistory={callHistory}
        guestInfo={guestInfo}
        callBackGuestInfo={callBackGuestInfo}
        handleCallBackFromHistory={handleCallBackFromHistory}
        handleCallBack={handleCallBack}
        setCallBackGuestInfo={setCallBackGuestInfo}
        historyLoading={historyLoading}
        hasMoreHistory={hasMoreHistory}
        hasPreviousHistory={hasPreviousHistory}
        currentPage={currentPage}
        onLoadMore={handleLoadMoreHistory}
        onLoadPrevious={handleLoadPreviousHistory}
      />
    </div>
  )
}