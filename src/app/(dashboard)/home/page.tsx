'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import CallsDashboard from "@/components/calldashboard/calls-dashboard"
import NavigationOperator from "@/components/common/navigationOperator"
import { onMessage } from "firebase/messaging"
import { messaging } from "@/libs/firebase"


export default function HomePage() {
    const router = useRouter()
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const checkAuth = () => {
            console.log('🔐 [HomePage] Checking authentication...')
            
            // Check both localStorage and cookies for tokens
            const accessToken = localStorage.getItem('access_token') || 
                               (typeof document !== 'undefined' && document.cookie
                                 .split('; ')
                                 .find(row => row.startsWith('access_token='))
                                 ?.split('=')[1])
            
            const user = localStorage.getItem('user')
            
            console.log('🔐 [HomePage] Auth check results:', {
                hasAccessToken: !!accessToken,
                hasUser: !!user,
                tokenPreview: accessToken ? accessToken.substring(0, 20) + '...' : 'None'
            })
            
            if (!accessToken || !user) {
                console.log('❌ [HomePage] No valid authentication found, redirecting to login')
                setIsAuthenticated(false)
                setIsLoading(false)
                router.push('/login')
                return
            }
            
            try {
                // Validate user data
                const userData = JSON.parse(user)
                if (!userData.id && !userData.email) {
                    console.log('❌ [HomePage] Invalid user data, redirecting to login')
                    localStorage.clear()
                    router.push('/login')
                    return
                }
                
                console.log('✅ [HomePage] Authentication validated for user:', userData.email || userData.id)
                setIsAuthenticated(true)
            } catch (error) {
                console.log('❌ [HomePage] Invalid user data format, redirecting to login')
                localStorage.clear()
                router.push('/login')
                return
            }
            
            setIsLoading(false)
        }

        checkAuth()
        
        // Set up periodic auth checking (every 30 seconds)
        const interval = setInterval(checkAuth, 30000)
        
        return () => clearInterval(interval)
    }, [router])

    useEffect(() => {
        // Only set up FCM if authenticated
        if (!isAuthenticated) return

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
    }, [isAuthenticated])

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Checking authentication...</p>
                </div>
            </div>
        )
    }

    // Don't render dashboard if not authenticated (will redirect)
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Redirecting to login...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="h-full w-full bg-gray-50">
            <NavigationOperator />
            <main>
                <div className="w-full">
                    <CallsDashboard />
                    
                </div>
            </main>
        </div>
    )
}