'use client'
import { useEffect } from 'react'
import CallsDashboard from "@/components/calldashboard/calls-dashboard"
import { onMessage } from "firebase/messaging"
import { messaging } from "@/libs/firebase"
import CallHistory from '@/components/calldashboard/call-history'
import callHistory from '@/components/calldashboard/call-history'

export default function HomePage() {
    useEffect(() => {
        console.log('[HomePage] Component mounted, setting up FCM listener...')
        
        // Initialize FCM and listen for foreground messages
        if (messaging) {
            console.log('[HomePage] Firebase messaging available, setting up listener...')
            
            onMessage(messaging, (payload) => {
                console.log('[HomePage] ✅ Foreground message received:', payload)
                console.log('[HomePage] Payload data:', payload.data)
                console.log('[HomePage] Payload notification:', payload.notification)
                
                // Check for callId in payload data
                if (payload.data && payload.data.callId) {
                    console.log('[HomePage] 📞 Found callId in payload data, creating incoming call event')
                    console.log('[HomePage] CallId:', payload.data.callId)
                    console.log('[HomePage] OperatorId:', payload.data.operatorId)
                    console.log('[HomePage] RoomName:', payload.data.roomName)
                    console.log('[HomePage] Timestamp:', payload.data.timestamp)
                    
                    // Create the event data
                    const eventData = {
                        callId: payload.data.callId,
                        operatorId: payload.data.operatorId,
                        timestamp: payload.data.timestamp,
                        language: payload.data.language || 'en',
                        roomName: payload.data.roomName
                    }
                    
                    console.log('[HomePage] 🚀 Dispatching incoming-call event with data:', eventData)
                    
                    // Dispatch the custom event immediately
                    const event = new CustomEvent('incoming-call', {
                        detail: eventData,
                        bubbles: true
                    })
                    
                    const dispatched = window.dispatchEvent(event)
                    console.log('[HomePage] ✅ Custom event dispatched successfully, result:', dispatched)
                    
                } else {
                    console.warn('[HomePage] ⚠️ No callId found in payload data')
                    console.warn('[HomePage] Available data keys:', Object.keys(payload.data || {}))
                }
            })
            
            console.log('[HomePage] 🎯 FCM onMessage listener set up successfully')
        } else {
            console.warn('[HomePage] ⚠️ Firebase messaging not available')
        }

        // Also register service worker message listener as backup
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.addEventListener('message', (event) => {
                console.log('[HomePage] 📱 Service worker message received:', event.data)
                if (event.data && event.data.type === 'INCOMING_CALL') {
                    console.log('[HomePage] 📞 Incoming call from service worker:', event.data.payload)
                    
                    const eventData = {
                        callId: event.data.payload.callId,
                        operatorId: event.data.payload.operatorId,
                        timestamp: event.data.payload.timestamp,
                        language: event.data.payload.language || 'en',
                        roomName: event.data.payload.roomName
                    }
                    
                    const customEvent = new CustomEvent('incoming-call', {
                        detail: eventData,
                        bubbles: true
                    })
                    
                    window.dispatchEvent(customEvent)
                    console.log('[HomePage] ✅ Custom event dispatched from service worker message')
                }
            })
        }
    }, [])

    return(
        <>
        <CallsDashboard/>
      </>
    )
}