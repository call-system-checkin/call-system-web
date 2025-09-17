import { useState, useEffect, useCallback, useRef } from 'react';
import { LocalTrack, Room } from 'twilio-video';
import { useTwilioConnection } from './useTwilioConnection';
import { useTwilioParticipants } from './useTwilioParticipants';
import { useTwilioMedia } from './useTwilioMedia';
import { useTwilioRoomEvents } from './useTwilioRoomEvents';
import axiosInstance from '@/libs/axios';

interface UseTwilioVideoProps {
    callId?: string;
    roomData?: {
        roomName: string;
        operatorToken: string;
        guestToken: string;
    };
    userType?: 'operator' | 'guest';
}

export const useTwilioVideo = ({ callId, roomData, userType = 'operator' }: UseTwilioVideoProps) => {
    const [room, setRoom] = useState<Room | null>(null);
    const participantManager = useTwilioParticipants();
    const mediaManager = useTwilioMedia(room);
    const hasEndedRef = useRef(false);
    const isStoppable = (track: LocalTrack): track is LocalTrack & { stop: () => void } => {
        return typeof (track as unknown as { stop?: () => void }).stop === 'function';
    };

    const cleanup = useCallback(() => {
        console.log('[TwilioVideo] cleanup called');
        if (room) {
            console.log('[TwilioVideo] Disconnecting room:', room.name);
            room.disconnect();
        }
        // Properly stop all local tracks
        mediaManager.stopAllTracks();
        participantManager.clearParticipants();
    }, [room, mediaManager, participantManager]);

    const endCallForBoth = async (reason: string) => {
        console.log('🔚 [VideoCall] Ending call for both participants, reason:', reason);
        
        // Record call end if we have a callId
        if (callId) {
            try {
                await axiosInstance.post('/online-checkin/end-video-call', { callId });
                console.log('✅ [VideoCall] Call end recorded successfully');
            } catch (error) {
                console.error('❌ [VideoCall] Failed to record call end:', error);
            }
        }

        // Clean up Twilio connection
        cleanup();
        
        // Redirect based on user type
        if (userType === 'guest') {
            console.log('🏠 [VideoCall] Redirecting guest to landing page');
            window.location.href = '/';
        } else {
            console.log('🏠 [VideoCall] Redirecting operator to dashboard');
            window.location.href = '/home';
        }
    };

    // Simplified localStorage sync - remove automatic check on mount
    useEffect(() => {
        if (!callId) return;
        const key = `twilio-room-expired-${callId}`;

        const handleStorage = (e: StorageEvent) => {
            if (e.key === key && e.newValue && !hasEndedRef.current) {
                console.log('[TwilioVideo] handleStorage: Other participant ended call');
                hasEndedRef.current = true;
                cleanup();
                const redirectPath = userType === 'guest' ? '/' : '/home';
                console.log(`[TwilioVideo] Redirecting to ${redirectPath} (other ended call)`);
                window.location.replace(redirectPath);
            }
        };

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [callId, cleanup, userType]);

    const handleLocalParticipant = useCallback(async (twilioRoom: Room) => {
        const localParticipant = twilioRoom.localParticipant;
        console.log('🎥 [VideoCall] Local participant:', localParticipant.identity);

        // Handle existing tracks
        localParticipant.videoTracks.forEach(mediaManager.attachLocalVideo);
        localParticipant.audioTracks.forEach(publication => {
            if (publication.track && !publication.track.isEnabled) {
                publication.track.enable();
            }
        });

        // Collect all local tracks
        const tracks: LocalTrack[] = [];
        localParticipant.audioTracks.forEach(pub => pub.track && tracks.push(pub.track));
        localParticipant.videoTracks.forEach(pub => pub.track && tracks.push(pub.track));
        mediaManager.setLocalTracks(tracks);
        
        console.log('[TwilioVideo] handleLocalParticipant: Set local tracks:', tracks.length);
    }, [mediaManager]);

    useTwilioRoomEvents({
        room,
        setRoom,
        participantManager,
        mediaManager,
        cleanup,
        endCallForBoth,
        userType,
        callId,
    });

    const connection = useTwilioConnection({
        userType,
        onRoomConnected: (room: Room) => {
            console.log('[TwilioVideo] onRoomConnected:', room.name);
            setRoom(room);
            handleLocalParticipant(room);
        },
        onConnectionError: (error) => {
            console.error('[TwilioVideo] Connection error:', error);
        }
    });
        const initializeTwilioVideo = async () => {
        const token = userType === 'guest' ? roomData?.guestToken : roomData?.operatorToken;
        const roomName = roomData?.roomName;

        if (!token || !roomName) {
            console.error('[TwilioVideo] Missing token or room name');
            connection.setError('Missing token or room name');
            return;
        }

        console.log('[TwilioVideo] Connecting to room:', roomName, 'as', userType);
        await connection.connectToRoom(token, roomName, (twilioRoom: Room) => {
            console.log('[TwilioVideo] Connected to Twilio room:', twilioRoom.name);
            setRoom(twilioRoom);
            handleLocalParticipant(twilioRoom);
        });
    };

    useEffect(() => {
        if (!callId || !roomData) return; // <-- Fix: Only run if both are present

        console.log('🎥 [VideoCall] Initializing Twilio Video call for:', callId, roomData);
        initializeTwilioVideo();

        return () => {
            console.log('[TwilioVideo] useEffect cleanup');
            cleanup();
        };
        // Only depend on callId and roomData to avoid infinite loop
        // Remove cleanup from deps to avoid re-running on every render
    }, [callId, roomData]);



    return {
        room,
        isConnected: connection.isConnected,
        isMuted: mediaManager.isMuted,
        isVideoOn: mediaManager.isVideoOn,
        connectionStatus: connection.connectionStatus,
        error: connection.error,
        participants: participantManager.participants,
        localVideoRef: mediaManager.localVideoRef,
        localVideoPipRef: mediaManager.localVideoPipRef,
        remoteVideoRef: mediaManager.remoteVideoRef,
        toggleMute: mediaManager.toggleMute,
        toggleVideo: mediaManager.toggleVideo,
        endCallForBoth,
        checkAudioLevels: mediaManager.checkAudioLevels
    };
};
       
