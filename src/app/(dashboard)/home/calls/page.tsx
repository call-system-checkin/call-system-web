'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import VideoCall from "@/components/videocall/page"


function CallPageContent() {
    const searchParams = useSearchParams()
    const callId = searchParams?.get('callId')
    const roomName = searchParams?.get('room')
    const operatorToken = searchParams?.get('token')

    // Defensive checks
    if (!roomName || !operatorToken) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600">Missing room name or token. Cannot join call.</p>
                    <button 
                        onClick={() => window.location.href = '/home'}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    // Pass roomName and operatorToken directly to VideoCall
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <VideoCall 
                callId={callId ?? undefined}
                roomData={{
                    roomName,
                    operatorToken,
                    guestToken: '', // leave blank for operator
                }}
            />
        </div>
    )
}

export default function CallPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CallPageContent />
        </Suspense>
    );
}