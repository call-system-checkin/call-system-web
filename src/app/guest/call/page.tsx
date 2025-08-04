'use client'

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import CallHeader from "@/components/videocall/callHeader";
import VideoDisplay from "@/components/videocall/components/VideoDisplay";
import CallControls from '@/components/videocall/components/CallControls';
import CallStatus from '@/components/videocall/components/CallStatus';
import { useTwilioVideo } from '@/hooks/twilio/useTwilioVideo';

function GuestCallContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    interface RoomData {
        roomName: string;
        operatorToken: string;
        guestToken: string;
    }
    const [roomData, setRoomData] = useState<RoomData | null>(null);
    const [callId, setCallId] = useState<string>('');

    useEffect(() => {
        const room = searchParams?.get('room');
        const token = searchParams?.get('token');
        const callIdParam = searchParams?.get('callId');

        console.log('🎭 [Guest] URL params:', { 
            room, 
            token: token?.substring(0, 50) + '...', 
            callIdParam,
            tokenLength: token?.length,
            tokenStartsWithEyJ: token?.startsWith('eyJ')
        });
        
        // Add more detailed token validation
        if (token) {
            try {
                // Try to decode the JWT header to validate format
                const parts = token.split('.');
                if (parts.length === 3) {
                    const header = JSON.parse(atob(parts[0]));
                    const payload = JSON.parse(atob(parts[1]));
                    console.log('🎫 [Guest] Token header:', header);
                    console.log('🎫 [Guest] Token payload identity:', payload.grants?.identity);
                    console.log('🎫 [Guest] Token payload room:', payload.grants?.video?.room);
                    console.log('🎫 [Guest] Token expiry:', new Date(payload.exp * 1000));
                } else {
                    console.error('❌ [Guest] Token does not have 3 parts:', parts.length);
                }
            } catch (e) {
                console.error('❌ [Guest] Failed to decode token:', e);
            }
        }

        if (room && token && callIdParam) {
            console.log('✅ [Guest] Setting room data...');
            setCallId(callIdParam);
            setRoomData({
                roomName: room,
                operatorToken: '',
                guestToken: token
            });
            console.log('✅ [Guest] Room data set successfully');
        } else {
            console.error('❌ [Guest] Missing required URL parameters:', { 
                hasRoom: !!room, 
                hasToken: !!token, 
                hasCallId: !!callIdParam 
            });
        }
    }, [searchParams]);

    const {
        isConnected,
        connectionStatus,
        error,
        participants,
        localVideoRef,
        localVideoPipRef,
        remoteVideoRef,
        toggleMute,
        toggleVideo,
        endCallForBoth,
        isMuted,
        isVideoOn
    } = useTwilioVideo({ callId, roomData: roomData ?? undefined, userType: 'guest' });

    // Add more detailed logging when connection status changes
    useEffect(() => {
        console.log('🔄 [Guest] Connection state update:', {
            connectionStatus,
            isConnected,
            error,
            participantCount: participants.size,
            roomData: roomData ? { roomName: roomData.roomName, hasToken: !!roomData.guestToken } : null
        });
        
        if (error) {
            console.error('❌ [Guest] Detailed error:', error);
        }
        
        if (participants.size > 0) {
            console.log('👥 [Guest] Participants found:', Array.from(participants.keys()));
        }
    }, [connectionStatus, isConnected, error, participants, roomData]);

    const endCall = () => {
        console.log('📞 [GuestCall] Guest ending call');
        endCallForBoth('user_ended_call'); // Use consistent reason
    };

    const retryConnection = () => {
        console.log('🔄 [Guest] Retrying connection...');
        // Instead of full page reload, try to reconnect
        if (roomData) {
            // Force component remount to retry connection
            setRoomData(null);
            setTimeout(() => {
                setRoomData(roomData);
            }, 1000);
        }
    };

    const goBackToLanding = () => {
        router.push('/');
    };

    const participantCount = participants.size + (isConnected ? 1 : 0);

    if (!roomData) {
        return (
            <div className="w-screen h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-bold mb-2">Loading...</h2>
                    <p>Preparing video call...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-screen bg-gray-50 flex items-center justify-center flex-col gap-2">
            <CallHeader />

            <CallStatus
                error={error}
                connectionStatus={connectionStatus}
                callId={callId}
                roomName={roomData?.roomName}
                participantCount={participantCount}
                onRetryConnection={retryConnection}
            />
            
            <VideoDisplay
                participants={participants}
                localVideoRef={localVideoRef}
                remoteVideoRef={remoteVideoRef}
                localVideoPipRef={localVideoPipRef}
                testMode={false}
                userType="guest"
            />

            <CallControls
                isMuted={isMuted}
                isVideoOn={isVideoOn}
                isConnected={isConnected}
                error={error}
                onToggleMute={toggleMute}
                onToggleVideo={toggleVideo}
                onEndCall={endCall}
            />

            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded">
                <p><strong>Connection Status:</strong> {connectionStatus}</p>
                <p><strong>Is Connected:</strong> {isConnected ? 'Yes' : 'No'}</p>
                <p><strong>Token Valid:</strong> {roomData.guestToken.startsWith('eyJ') ? 'Yes' : 'No'}</p>
                <p><strong>Token Length:</strong> {roomData.guestToken.length}</p>
                <p><strong>Room Name:</strong> {roomData.roomName}</p>
                <p><strong>Call ID:</strong> {callId}</p>
                <p><strong>Audio Muted:</strong> {isMuted ? 'Yes' : 'No'}</p>
                <p><strong>Video On:</strong> {isVideoOn ? 'Yes' : 'No'}</p>
                <p><strong>Participants Count:</strong> {participants.size}</p>
                <p><strong>Remote Participant IDs:</strong> {Array.from(participants.keys()).join(', ') || 'None'}</p>
                {error && <p><strong>Error:</strong> <span className="text-red-600">{error}</span></p>}
                
                {/* Add manual back button for user control */}
                <div className="mt-2 pt-2 border-t border-green-300">
                    <button
                        onClick={goBackToLanding}
                        className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                    >
                        ← Back to Landing
                    </button>
                    <button
                        onClick={retryConnection}
                        className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 ml-2"
                    >
                        🔄 Retry Connection
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function GuestCallPage() {
    return (
        <Suspense fallback={<div>Loading guest call...</div>}>
            <GuestCallContent />
        </Suspense>
    );
}
        

