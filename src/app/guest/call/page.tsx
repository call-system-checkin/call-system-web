'use client'

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import CallHeader from "@/components/videocall/callHeader";
import VideoDisplay from "@/components/videocall/components/VideoDisplay";
import { useTwilioVideo } from "@/hooks/useTwilioVideo";
import CallControls from '@/components/videocall/components/CallControls';
import CallStatus from '@/components/videocall/components/CallStatus';

function GuestCallContent() {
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

        console.log('🎭 [Guest] URL params:', { room, token: token?.substring(0, 50) + '...', callIdParam });

        if (room && token && callIdParam) {
            setCallId(callIdParam);
            setRoomData({
                roomName: room,
                operatorToken: '',
                guestToken: token
            });
            console.log('✅ [Guest] Room data set successfully');
        } else {
            console.error('❌ [Guest] Missing required URL parameters');
        }
    }, [searchParams]);

    const {
        isConnected,
        isMuted,
        isVideoOn,
        connectionStatus,
        error,
        participants,
        localVideoRef,
        localVideoPipRef,
        remoteVideoRef,
        toggleMute,
        toggleVideo,
        endCallForBoth
    } = useTwilioVideo({ callId, roomData: roomData ?? undefined, userType: 'guest' });

    const endCall = () => {
        console.log('📞 [GuestCall] Guest ending call');
        endCallForBoth('guest_left');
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
                participantCount={participantCount} onRetryConnection={function (): void {
                    throw new Error('Function not implemented.');
                } }            />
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
                {/* <p><strong>GUEST DEBUG:</strong> Remote Participants: {participants.size}, Connected: {isConnected ? 'Yes' : 'No'}</p>
                <p><strong>Total in Call:</strong> {participantCount} (You + {participants.size} others)</p>
                <p><strong>Layout:</strong> {participants.size > 0 ? 'Operator in big screen, You in small screen' : 'You in full screen'}</p> */}
                <p><strong>Remote Participant IDs:</strong> {Array.from(participants.keys()).join(', ') || 'None'}</p>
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
