import React from 'react';
import { RemoteParticipant } from 'twilio-video';

interface VideoDisplayProps {
    participants: Map<string, unknown>;
    localVideoRef: React.RefObject<HTMLDivElement | null>;
    remoteVideoRef: React.RefObject<HTMLDivElement | null>;
    localVideoPipRef: React.RefObject<HTMLDivElement | null>;
    testMode?: boolean;
    userType?: 'operator' | 'guest';
}

export default function VideoDisplay({ participants, localVideoRef, remoteVideoRef, localVideoPipRef, testMode = false, userType = 'operator' }: VideoDisplayProps) {
    // Show local video full screen ONLY when testMode is true OR when no remote participants
    const showLocalFullScreen = testMode || participants.size === 0;
    
    // Determine labels based on user type
    const localUserLabel = userType === 'operator' ? 'You (Operator)' : 'You (Guest)';
    const remoteUserLabel = userType === 'operator' ? 'Guest' : 'Operator';
    
    console.log('🖥️ [VideoDisplay] Participants:', participants.size, 'TestMode:', testMode, 'ShowLocalFullScreen:', showLocalFullScreen, 'UserType:', userType);

    return (
        <div className="relative bg-gray-900 aspect-video w-full max-w-4xl rounded-lg overflow-hidden">
            {showLocalFullScreen ? (
                // Local participant full screen (when alone or in test mode)
                <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <div ref={localVideoRef} className="w-full h-full bg-gray-700" />
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                        {localUserLabel} {testMode && "- TEST MODE"}
                    </div>
                </div>
            ) : (
                // Remote participant full screen, local participant PiP
                <div className="w-full h-full relative">
                    {/* Remote video in big screen */}
                    <div ref={remoteVideoRef} className="w-full h-full bg-gray-800" />
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                        {remoteUserLabel}
                    </div>
                    
                    {/* Local video in small PiP */}
                    <div className="absolute top-4 right-4 w-48 h-36 bg-gray-700 rounded-lg overflow-hidden shadow-lg">
                        <div ref={localVideoPipRef} className="w-full h-full bg-gray-700" />
                        <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white px-1 py-0.5 rounded text-xs">
                            You
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
