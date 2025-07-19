'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import VideoCall from "@/components/videocall/page"


type RoomData = {
    roomName: string;
    operatorToken: string;
    guestToken: string;
};

function CallPageContent() {
    const searchParams = useSearchParams()
    const callId = searchParams?.get('callId')
    const [roomData, setRoomData] = useState<RoomData | undefined>(undefined)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!callId) {
            setError('No call ID provided')
            setLoading(false)
            return
        }

        // Here you would typically fetch room data and tokens from your backend
        // For now, we'll simulate this
        console.log('Joining call with ID:', callId)
        
        // You'll need to create an API endpoint to get room details and tokens
        // based on the callId
        fetchRoomData(callId)
    }, [callId])

    const fetchRoomData = async (callId: string) => {
        try {
            // Fetch real room data from your backend
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms/${callId}`);
            const data = await response.json();

            if (!data.success || !data.data) {
                throw new Error('Backend did not return valid room data');
            }

            const roomData = {
                roomName: data.data.roomName,
                operatorToken: data.data.operatorToken,
                guestToken: data.data.guestToken
            };

            setRoomData(roomData);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching room data:', err);
            setError('Failed to load room data');
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading video call...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600">{error}</p>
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

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <VideoCall 
                callId={callId ?? undefined}
                roomData={roomData}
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