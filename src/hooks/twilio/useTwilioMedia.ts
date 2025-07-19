import { useState, useRef } from 'react';
import {
  LocalTrack,
  Room,
  Track,
  RemoteTrack,
  LocalVideoTrackPublication,
  RemoteVideoTrack,
  RemoteAudioTrack
} from 'twilio-video';



export const useTwilioMedia = (room: Room | null) => {
    const [localTracks, setLocalTracks] = useState<LocalTrack[]>([]);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOn, setIsVideoOn] = useState(true);
    
    const localVideoRef = useRef<HTMLDivElement>(null);
    const localVideoPipRef = useRef<HTMLDivElement>(null);
    const remoteVideoRef = useRef<HTMLDivElement>(null);

    const attachLocalVideo = (publication: LocalVideoTrackPublication) => {
        if (publication.track) {
            console.log('📹 [VideoCall] Attaching local video track');
            
            // Create separate video elements for each container
            const videoElement1 = publication.track.attach();
            const videoElement2 = publication.track.attach();
            
            // Style both video elements
            [videoElement1, videoElement2].forEach((element: HTMLMediaElement) => {
                element.style.width = '100%';
                element.style.height = '100%';
                element.style.objectFit = 'cover';
                (element as HTMLVideoElement).muted = true;
            });

            // Attach to containers
            if (localVideoRef.current) {
                localVideoRef.current.innerHTML = '';
                localVideoRef.current.appendChild(videoElement1);
            }
            if (localVideoPipRef.current) {
                localVideoPipRef.current.innerHTML = '';
                localVideoPipRef.current.appendChild(videoElement2);
            }
        }
    };

   const attachRemoteTrack = (track: Track, participantIdentity: string) => {
    const remoteTrack = track as RemoteTrack;

    if (remoteTrack.kind === 'video' && remoteVideoRef.current) {
        const videoElement = remoteTrack.attach();
        videoElement.style.width = '100%';
        videoElement.style.height = '100%';
        videoElement.style.objectFit = 'cover';
        remoteVideoRef.current.innerHTML = '';
        remoteVideoRef.current.appendChild(videoElement);
    } else if (remoteTrack.kind === 'audio') {
        console.log('🔊 [VideoCall] Attaching remote audio track from:', participantIdentity);
        const audioElement = remoteTrack.attach();
        audioElement.autoplay = true;
        audioElement.volume = 1.0;
        document.body.appendChild(audioElement);
    }
};

const detachTrack = (track: Track) => {
    (track as RemoteVideoTrack | RemoteAudioTrack).detach?.().forEach((element: HTMLElement) => {
        element.remove();
    });
};


    const toggleMute = () => {
        if (room?.localParticipant) {
            console.log('🎤 [VideoCall] Toggling mute. Current state:', isMuted);
            
            room.localParticipant.audioTracks.forEach(publication => {
                if (publication.track) {
                    if (!isMuted) {
                        publication.track.disable();
                        console.log('🔇 [VideoCall] Audio muted');
                    } else {
                        publication.track.enable();
                        console.log('🔊 [VideoCall] Audio unmuted');
                        
                        if (publication.track.mediaStreamTrack) {
                            publication.track.mediaStreamTrack.enabled = true;
                        }
                    }
                }
            });
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (room?.localParticipant) {
            room.localParticipant.videoTracks.forEach(publication => {
                if (publication.track) {
                    if (isVideoOn) {
                        publication.track.disable();
                        console.log('📹 [VideoCall] Video disabled');
                        
                        if (localVideoRef.current) localVideoRef.current.innerHTML = '';
                        if (localVideoPipRef.current) localVideoPipRef.current.innerHTML = '';
                    } else {
                        publication.track.enable();
                        console.log('📹 [VideoCall] Video enabled');
                        attachLocalVideo(publication);
                    }
                }
            });
            setIsVideoOn(!isVideoOn);
        }
    };

    const checkAudioLevels = () => {
        if (room?.localParticipant) {
            room.localParticipant.audioTracks.forEach(publication => {
                if (publication.track?.mediaStreamTrack) {
                    console.log('🎤 [VideoCall] Audio track debug:', {
                        enabled: publication.track.isEnabled,
                        mediaStreamEnabled: publication.track.mediaStreamTrack.enabled,
                        readyState: publication.track.mediaStreamTrack.readyState,
                        muted: publication.track.mediaStreamTrack.muted
                    });
                }
            });
        }
    };

    return {
        localTracks,
        setLocalTracks,
        isMuted,
        isVideoOn,
        localVideoRef,
        localVideoPipRef,
        remoteVideoRef,
        attachLocalVideo,
        attachRemoteTrack,
        detachTrack,
        toggleMute,
        toggleVideo,
        checkAudioLevels
    };
};
