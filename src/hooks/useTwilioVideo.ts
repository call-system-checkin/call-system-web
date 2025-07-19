import { useState, useEffect, useCallback } from 'react';
import { Room, RemoteParticipant, LocalTrack } from 'twilio-video';
import { useTwilioConnection } from './twilio/useTwilioConnection';
import { useTwilioParticipants } from './twilio/useTwilioParticipants';
import { useTwilioMedia } from './twilio/useTwilioMedia';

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

    // Define handlers before using them
    const handleLocalParticipant = useCallback((twilioRoom: Room) => {
        const localParticipant = twilioRoom.localParticipant;
        console.log('🎥 [VideoCall] Local participant:', localParticipant.identity);

        // Attach local video tracks
        localParticipant.videoTracks.forEach(mediaManager.attachLocalVideo);

        // Ensure audio tracks are enabled
        localParticipant.audioTracks.forEach(publication => {
            if (publication.track && !publication.track.isEnabled) {
                publication.track.enable();
            }
        });

        // Store local tracks
        const tracks: LocalTrack[] = [];
        localParticipant.audioTracks.forEach(pub => pub.track && tracks.push(pub.track));
        localParticipant.videoTracks.forEach(pub => pub.track && tracks.push(pub.track));
        mediaManager.setLocalTracks(tracks);
    }, [mediaManager]);

    const handleRemoteParticipant = useCallback((participant: RemoteParticipant) => {
        console.log('👥 [VideoCall] Remote participant connected:', participant.identity);
        
        participantManager.addParticipant(participant);

        // Attach existing tracks
        participant.tracks.forEach(publication => {
            if (publication.isSubscribed && publication.track) {
                mediaManager.attachRemoteTrack(publication.track, participant.identity);
            }
        });

        // Handle new tracks
        participant.on('trackSubscribed', (track) => {
            mediaManager.attachRemoteTrack(track, participant.identity);
        });

        participant.on('trackUnsubscribed', mediaManager.detachTrack);
    }, [participantManager, mediaManager]);

    const handleParticipantDisconnected = useCallback((participant: RemoteParticipant) => {
        console.log('👋 [VideoCall] Participant disconnected:', participant.identity);
        console.log('👋 [VideoCall] Manually ending call?', connection.isManuallyEndingCall.current);
        
        participantManager.removeParticipant(participant.sid);

        // Use setTimeout to check participant count after state update
        setTimeout(() => {
            if (participantManager.participants.size === 0 && connection.isConnected && !connection.isManuallyEndingCall.current) {
                console.log('📞 [VideoCall] Last participant left, ending call');
                endCallForBoth('other_participant_left');
            }
        }, 100);
    }, [participantManager]);

    const handleRoomDisconnected = useCallback(() => {
        console.log('📞 [VideoCall] Room disconnected');
        connection.setIsConnected(false);
        setRoom(null);
        cleanup();
    }, []);

    const handleRoomConnected = useCallback((twilioRoom: Room) => {
        setRoom(twilioRoom);
        handleLocalParticipant(twilioRoom);
        
        // Handle existing participants
        console.log(`👥 [VideoCall] Found ${twilioRoom.participants.size} existing participants in room`);
        twilioRoom.participants.forEach(handleRemoteParticipant);
        
        // Set up event listeners
        twilioRoom.on('participantConnected', handleRemoteParticipant);
        twilioRoom.on('participantDisconnected', handleParticipantDisconnected);
        twilioRoom.on('disconnected', handleRoomDisconnected);
    }, [handleLocalParticipant, handleRemoteParticipant, handleParticipantDisconnected, handleRoomDisconnected]);

    const connection = useTwilioConnection({
        userType,
        onRoomConnected: handleRoomConnected,
        onConnectionError: (error) => console.error('Connection error:', error)
    });

    useEffect(() => {
        if (callId && roomData) {
            console.log('🎥 [VideoCall] Initializing Twilio Video call for:', callId);
            initializeTwilioVideo();
        }

        return () => {
            cleanup();
        };
    }, [callId, roomData]);

    const initializeTwilioVideo = async () => {
        const token = userType === 'guest' ? roomData?.guestToken : roomData?.operatorToken;
        const roomName = roomData?.roomName;

        if (!token || !roomName) {
            connection.setError('Missing token or room name');
            return;
        }

        await connection.connectToRoom(token, roomName);
    };

    const endCallForBoth = useCallback((reason: string) => {
        console.log(`📞 [VideoCall] Ending call. Reason: ${reason}`);
        
        connection.isManuallyEndingCall.current = true;
        
        if (room?.state === 'connected') {
            room.disconnect();
        }
        
        cleanup();
        
        const redirectPath = userType === 'guest' ? '/' : '/home';
        connection.setConnectionStatus('Call ended');
        
        setTimeout(() => {
            window.location.href = redirectPath;
        }, 1500);
    }, [room, userType, connection]);

    const cleanup = () => {
        if (room) room.disconnect();
        mediaManager.localTracks.forEach(track => {
            if (typeof (track as any).stop === 'function') {
                (track as any).stop();
            }
        });
        mediaManager.setLocalTracks([]);
        participantManager.clearParticipants();
    };

    const retryConnection = () => {
        connection.setError('');
        initializeTwilioVideo();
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
        retryConnection,
        cleanup,
        userType,
        endCallForBoth,
        checkAudioLevels: mediaManager.checkAudioLevels
    };
};
