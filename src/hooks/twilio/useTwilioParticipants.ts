import { useState } from 'react';
import { RemoteParticipant } from 'twilio-video';

export const useTwilioParticipants = () => {
    const [participants, setParticipants] = useState<Map<string, RemoteParticipant>>(new Map());

    const addParticipant = (participant: RemoteParticipant) => {
        setParticipants(prev => {
            // Prevent infinite loop: only update if participant is not already present
            if (prev.has(participant.sid)) {
                return prev;
            }
            const newMap = new Map(prev);
            newMap.set(participant.sid, participant);
            console.log(`👥 [VideoCall] Updated participants map, now has ${newMap.size} participants`);
            return newMap;
        });
    };

    const removeParticipant = (participantSid: string) => {
        setParticipants(prev => {
            if (!prev.has(participantSid)) {
                return prev;
            }
            const newMap = new Map(prev);
            newMap.delete(participantSid);
            console.log(`👥 [VideoCall] Participants after removal: ${newMap.size}`);
            // Add this log to see the current SIDs
            console.log('[VideoCall] Current participant SIDs:', Array.from(newMap.keys()));
            return newMap;
        });
    };

    const clearParticipants = () => {
        setParticipants(new Map());
    };

    return {
        participants,
        addParticipant,
        removeParticipant,
        clearParticipants
    };
};
