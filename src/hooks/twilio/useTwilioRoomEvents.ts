import { useEffect } from 'react';
import { Room, RemoteParticipant } from 'twilio-video';

interface UseTwilioRoomEventsProps {
    room: Room | null;
    setRoom: (room: Room | null) => void;
    participantManager: {
        addParticipant: (participant: RemoteParticipant) => void;
        removeParticipant: (sid: string) => void;
    };
    mediaManager: {
        attachRemoteTrack: (track: import('twilio-video').Track, identity: string) => void;
        detachTrack: (track: import('twilio-video').Track) => void;
    };
    cleanup: () => void;
    endCallForBoth: (reason: string) => void;
    userType: 'operator' | 'guest';
    callId?: string;
    // Add these two props for remote end call triggers
    endGuestFromOperator?: () => void;
    endOperatorFromGuest?: () => void;
}

export function useTwilioRoomEvents({
    room,
    setRoom,
    participantManager,
    mediaManager,
    cleanup,
    endCallForBoth,
    userType,
    endGuestFromOperator,
    endOperatorFromGuest,
}: UseTwilioRoomEventsProps) {
    // Setup Twilio room event listeners
    useEffect(() => {
        if (!room) return;

        const handleParticipantConnected = (participant: RemoteParticipant) => {
            participantManager.addParticipant(participant);
            participant.tracks.forEach(publication => {
                if (publication.isSubscribed && publication.track) {
                    mediaManager.attachRemoteTrack(publication.track, participant.identity);
                }
            });
            participant.on('trackSubscribed', (track) => {
                mediaManager.attachRemoteTrack(track, participant.identity);
            });
            participant.on('trackUnsubscribed', mediaManager.detachTrack);
        };

        const handleParticipantDisconnected = (participant: RemoteParticipant) => {
            participantManager.removeParticipant(participant.sid);
            console.log('[TwilioVideoEvents] Participant disconnected:', participant.identity);
            console.log('[TwilioVideoEvents] User type:', userType);
            console.log('[TwilioVideoEvents] Local participant:', room?.localParticipant.identity);

            // End call when ANY participant leaves - works for both directions
            console.log('[TwilioVideoEvents] Any participant left, ending call for both');
            
            // Add a small delay to ensure proper cleanup
            setTimeout(() => {
                endCallForBoth('participant_left');
            }, 500);
        };

        const handleRoomDisconnected = () => {
            console.log('[TwilioVideoEvents] Room disconnected');
            setRoom(null);
            cleanup();
        };

        room.on('participantConnected', handleParticipantConnected);
        room.on('participantDisconnected', handleParticipantDisconnected);
        room.on('disconnected', handleRoomDisconnected);

        // Attach tracks for existing participants
        room.participants.forEach(handleParticipantConnected);

        return () => {
            room.off('participantConnected', handleParticipantConnected);
            room.off('participantDisconnected', handleParticipantDisconnected);
            room.off('disconnected', handleRoomDisconnected);
        };
    }, [room, setRoom, participantManager, mediaManager, cleanup, endCallForBoth, userType, endGuestFromOperator, endOperatorFromGuest]);
}
