import { useState, useRef } from 'react';
import { connect, Room } from 'twilio-video';

interface UseTwilioConnectionProps {
    userType: 'operator' | 'guest';
    onRoomConnected: (room: Room) => void;
    onConnectionError: (error: string) => void;
}

export const useTwilioConnection = ({ userType, onConnectionError }: UseTwilioConnectionProps) => {
    const [isConnected, setIsConnected] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('Initializing...');
    const [error, setError] = useState('');
    const isManuallyEndingCall = useRef(false);

    const connectToRoom = async (token: string, roomName: string, onRoomConnected: (room: Room) => void) => {
        try {
            setConnectionStatus('Connecting to video room...');
            setError('');

            console.log(`🎥 [VideoCall] Connecting ${userType} to room with token...`);

            const twilioRoom = await connect(token, {
                name: roomName,
                audio: true,
                video: { width: 640, height: 480, frameRate: 24 },
                bandwidthProfile: {
                    video: {
                        mode: 'collaboration',
                        maxTracks: 10,
                        renderDimensions: {
                            high: { height: 720, width: 1280 },
                            standard: { height: 480, width: 640 },
                            low: { height: 240, width: 320 }
                        }
                    }
                },
                dominantSpeaker: true,
                maxAudioBitrate: 16000,
                maxVideoBitrate: 2400000,
                preferredVideoCodecs: ['VP8', 'H264'],
                logLevel: 'warn'
            });

            console.log('✅ [VideoCall] Connected to Twilio room:', twilioRoom.name);
            setIsConnected(true);
            setConnectionStatus('Connected to video room');
            if (onRoomConnected) onRoomConnected(twilioRoom);

        } catch (error: unknown) {
            console.error('❌ [VideoCall] Error connecting to Twilio Video:', error);
            
            let errorMessage = 'Failed to connect to video room';

            if (typeof error === 'object' && error !== null) {
                const err = error as { message?: string; name?: string };
                if (err.message?.includes('token')) {
                    errorMessage = 'Invalid access token. Please try again.';
                } else if (err.message?.includes('room')) {
                    errorMessage = 'Room not found or expired.';
                } else if (err.name === 'NotAllowedError') {
                    errorMessage = 'Camera and microphone access denied. Please allow access and try again.';
                } else if (err.message) {
                    errorMessage = err.message;
                }
            }

            setError(errorMessage);
            setConnectionStatus('Failed to connect');
            onConnectionError(errorMessage);
        }
    };

    return {
        isConnected,
        setIsConnected,
        connectionStatus,
        setConnectionStatus,
        error,
        setError,
        isManuallyEndingCall,
        connectToRoom
    };
};

