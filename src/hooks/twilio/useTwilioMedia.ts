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


    const toggleVideo = async () => {
        if (room?.localParticipant) {
            if (isVideoOn) {
                // Turn video OFF - disable and stop the track
                room.localParticipant.videoTracks.forEach(publication => {
                    if (publication.track) {
                        publication.track.disable();
                        publication.track.stop(); // Stop the camera
                        console.log('📹 [VideoCall] Video disabled and camera stopped');
                    }
                });
                
                // Clear video displays
                if (localVideoRef.current) localVideoRef.current.innerHTML = '';
                if (localVideoPipRef.current) localVideoPipRef.current.innerHTML = '';
                
                setIsVideoOn(false);
            } else {
                // Turn video ON - need to get new video track
                try {
                    console.log('📹 [VideoCall] Getting new video track...');
                    
                    // Import video track creation function
                    const { createLocalVideoTrack } = await import('twilio-video');
                    
                    // Create new video track
                    const videoTrack = await createLocalVideoTrack({
                        width: 640,
                        height: 480,
                        frameRate: 24
                    });
                    
                    // Publish the new video track
                    const publication = await room.localParticipant.publishTrack(videoTrack);
                    
                    // Attach to video containers (ensure it's a video publication)
                    if (publication.track && publication.track.kind === 'video') {
                        attachLocalVideo(publication as LocalVideoTrackPublication);
                    }
                    
                    // Update local tracks
                    setLocalTracks(prev => [...prev.filter(t => t.kind !== 'video'), videoTrack]);
                    
                    setIsVideoOn(true);
                    console.log('📹 [VideoCall] Video enabled with new track');
                    
                } catch (error) {
                    console.error('❌ [VideoCall] Failed to create new video track:', error);
                    // Don't change the state if we failed to get video
                }
            }
        }
    };

    const toggleMute = async () => {
        if (room?.localParticipant) {
            console.log('🎤 [VideoCall] Toggling mute. Current state:', isMuted);
            
            if (!isMuted) {
                // Mute audio
                room.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track) {
                        publication.track.disable();
                        if (publication.track.mediaStreamTrack) {
                            publication.track.mediaStreamTrack.enabled = false;
                        }
                        console.log('🔇 [VideoCall] Audio muted');
                    }
                });
                setIsMuted(true);
            } else {
                // Unmute audio - check if we need to create new track
                let hasWorkingAudio = false;
                
                room.localParticipant.audioTracks.forEach(publication => {
                    if (publication.track && publication.track.mediaStreamTrack.readyState === 'live') {
                        publication.track.enable();
                        if (publication.track.mediaStreamTrack) {
                            publication.track.mediaStreamTrack.enabled = true;
                        }
                        hasWorkingAudio = true;
                        console.log('🔊 [VideoCall] Audio unmuted');
                    }
                });
                
                // If no working audio track, create a new one
                if (!hasWorkingAudio) {
                    try {
                        console.log('🎤 [VideoCall] Creating new audio track...');
                        const { createLocalAudioTrack } = await import('twilio-video');
                        const audioTrack = await createLocalAudioTrack();
                        await room.localParticipant.publishTrack(audioTrack);
                        setLocalTracks(prev => [...prev.filter(t => t.kind !== 'audio'), audioTrack]);
                        console.log('🔊 [VideoCall] Audio enabled with new track');
                    } catch (error) {
                        console.error('❌ [VideoCall] Failed to create new audio track:', error);
                    }
                }
                
                setIsMuted(false);
            }
        }
    };

    // Add method to properly stop all tracks
    const stopAllTracks = () => {
        console.log('🛑 [VideoCall] Stopping all local tracks');
        localTracks.forEach(track => {
            // Only stop audio/video tracks, not data tracks
            if (track.kind === 'audio' || track.kind === 'video') {
                (track as { stop: () => void }).stop();
            }
        });
        setLocalTracks([]);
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
        checkAudioLevels,
        stopAllTracks
    };
};
