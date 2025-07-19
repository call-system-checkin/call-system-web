import { useState, useEffect, useCallback, useRef } from 'react';
import { LocalTrack, Room } from 'twilio-video';
import { useTwilioConnection } from './twilio/useTwilioConnection';
import { useTwilioParticipants } from './twilio/useTwilioParticipants';
import { useTwilioMedia } from './twilio/useTwilioMedia';
import { useTwilioRoomEvents } from './twilio/useTwilioRoomEvents';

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
        mediaManager.localTracks.forEach(track => {
            if (isStoppable(track)) {
                console.log('[TwilioVideo] Stopping local track:', track);
                track.stop();
            }
        });
        mediaManager.setLocalTracks([]);
        participantManager.clearParticipants();
    }, [room, mediaManager, participantManager]);

    const endCallForBoth = useCallback((reason: string) => {
        console.log(`[TwilioVideo] endCallForBoth called. Reason: ${reason}`);
        if (hasEndedRef.current) {
            console.log('[TwilioVideo] endCallForBoth: already ended, skipping.');
            return;
        }
        hasEndedRef.current = true;

        if (callId) {
            console.log(`[TwilioVideo] Setting localStorage twilio-room-expired-${callId}`);
            localStorage.setItem(`twilio-room-expired-${callId}`, Date.now().toString());
        }

        if (room?.state === 'connected') {
            console.log('[TwilioVideo] Room is connected, disconnecting...');
            room.disconnect();
        }
        cleanup();

        const redirectPath = userType === 'guest' ? '/login' : '/home';
        console.log(`[TwilioVideo] Redirecting to ${redirectPath}`);
        setTimeout(() => {
            console.log(`[TwilioVideo] End call SUCCESS: ${userType} redirected to ${redirectPath}`);
            window.location.replace(redirectPath);
        }, 300);
    }, [room, userType, cleanup, callId]);

    // --- Sync disconnect for the other party ---
    useEffect(() => {
        if (!callId) return;
        const key = `twilio-room-expired-${callId}`;

        const forceEndIfExpired = () => {
            if (!hasEndedRef.current && localStorage.getItem(key)) {
                console.log('[TwilioVideo] forceEndIfExpired: Room expired detected in localStorage');
                hasEndedRef.current = true;
                if (room?.state === 'connected') {
                    console.log('[TwilioVideo] forceEndIfExpired: Disconnecting room');
                    room.disconnect();
                }
                cleanup();
                const redirectPath = userType === 'guest' ? '/login' : '/home';
                console.log(`[TwilioVideo] forceEndIfExpired: Redirecting to ${redirectPath}`);
                if (userType === 'guest') {
                    window.location.replace(redirectPath);
                    setTimeout(() => {
                        console.log(`[TwilioVideo] End call SUCCESS: guest redirected to ${redirectPath} (operator ended call)`);
                        window.location.reload();
                    }, 100);
                } else {
                    console.log(`[TwilioVideo] End call SUCCESS: operator redirected to ${redirectPath} (guest ended call)`);
                    window.location.replace(redirectPath);
                }
            }
        };

        const handleStorage = (e: StorageEvent) => {
            if (e.key === key && e.newValue) {
                console.log('[TwilioVideo] handleStorage: Storage event detected for room expired');
                forceEndIfExpired();
            }
        };

        window.addEventListener('storage', handleStorage);
        // Only run check on mount, not every render

        forceEndIfExpired();

        return () => window.removeEventListener('storage', handleStorage);
    }, [callId, room, cleanup, userType]);

    const handleLocalParticipant = useCallback((twilioRoom: Room) => {
        const localParticipant = twilioRoom.localParticipant;
        console.log('🎥 [VideoCall] Local participant:', localParticipant.identity);

        localParticipant.videoTracks.forEach(mediaManager.attachLocalVideo);
        localParticipant.audioTracks.forEach(publication => {
            if (publication.track && !publication.track.isEnabled) {
                publication.track.enable();
            }
        });

        const tracks: LocalTrack[] = [];
        localParticipant.audioTracks.forEach(pub => pub.track && tracks.push(pub.track));
        localParticipant.videoTracks.forEach(pub => pub.track && tracks.push(pub.track));
        mediaManager.setLocalTracks(tracks);
        console.log('[TwilioVideo] handleLocalParticipant: Set local tracks:', tracks);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [callId, roomData]);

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

