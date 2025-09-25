'use client'

import { useEffect, useState, useRef } from 'react';
import CallHeader from "./callHeader";
// Import Twilio Video
import { connect, Room, RemoteParticipant, LocalTrack, Track } from 'twilio-video';
import axiosInstance from '@/libs/axios';
import React from 'react';

interface VideoCallProps {
    callId?: string
    roomData?: {
        roomName: string
        operatorToken: string
        guestToken: string
    }
}

const VideoCall = React.memo(function VideoCall({ callId, roomData }: VideoCallProps) {
    const [room, setRoom] = useState<Room | null>(null)
    const [isConnected, setIsConnected] = useState(false)
    const [localTracks, setLocalTracks] = useState<LocalTrack[]>([])
    const [isMuted, setIsMuted] = useState(false)
    const [isVideoOn, setIsVideoOn] = useState(true)
    const [connectionStatus, setConnectionStatus] = useState('Initializing...')
    const [error, setError] = useState('')
    const [participants, setParticipants] = useState<Map<string, RemoteParticipant>>(new Map())
    const [remoteSignal, setRemoteSignal] = useState<any>(null);

    const localVideoRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>
    const remoteVideoRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>
    const callRecordedRef = useRef(false);
    const deviceIdRef = useRef<string>(''); // Add this ref

    useEffect(() => {
        if (callId && roomData) {
            console.log('🎥 [VideoCall] Initializing Twilio Video call for:', callId)
            console.log('🎥 [VideoCall] Room data:', roomData)
            initializeTwilioVideo()
        }

        return () => {
            cleanup()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [callId, roomData])

    // Record call start when both participants are present
    useEffect(() => {
        if (
            callId &&
            room &&
            room.participants.size > 0 &&
            !callRecordedRef.current
        ) {
            let operatorId = '';
            let guestDeviceType = '';
            let deviceId = '';

            // Debug: Check all localStorage keys
            console.log('[VideoCall] All localStorage keys:', Object.keys(localStorage));
            console.log('[VideoCall] guestDevice:', localStorage.getItem('guestDevice'));
            console.log('[VideoCall] guest_data:', localStorage.getItem('guest_data'));
            console.log('[VideoCall] guestId:', localStorage.getItem('guestId'));

            // Try multiple possible localStorage keys
            const guestData = localStorage.getItem('guest_data') || localStorage.getItem('guestDevice');
            if (guestData) {
                try {
                    const parsed = JSON.parse(guestData);
                    console.log('[VideoCall] Parsed guest data:', parsed);
                    deviceId = parsed.deviceId || parsed.guestId || '';
                    guestDeviceType = parsed.deviceType || '';
                } catch (e) {
                    console.error('[VideoCall] Error parsing guest data:', e);
                }
            }

            // If no deviceId from guest data, try guestId from localStorage
            if (!deviceId) {
                deviceId = localStorage.getItem('guestId') || '';
                console.log('[VideoCall] Using guestId from localStorage:', deviceId);
            }

            // Find operatorId from Twilio identities
            room.participants.forEach(p => {
                if (p.identity.startsWith('operator')) operatorId = p.identity;
            });
            if (room.localParticipant.identity.startsWith('operator')) operatorId = room.localParticipant.identity;

            console.log('[VideoCall] Record start data:', {
                callId,
                deviceId,
                operatorId,
                guestDeviceType,
                hasDeviceId: !!deviceId,
                hasOperatorId: !!operatorId,
                roomParticipantsSize: room.participants.size,
                localIdentity: room.localParticipant.identity
            });

            if (!deviceId) {
                console.error('[VideoCall] ❌ No deviceId found in localStorage. Cannot record call start.');
                console.error('[VideoCall] Available localStorage keys:', Object.keys(localStorage));
                return;
            }

            if (!operatorId) {
                console.error('[VideoCall] ❌ No operatorId found. Cannot record call start.');
                return;
            }

            // Store deviceId in ref for later use - THIS IS CRITICAL
            deviceIdRef.current = deviceId;
            console.log('[VideoCall] Stored deviceId in ref:', deviceIdRef.current);

            const recordData = {
                callId,
                deviceId,
                operatorId,
                guestDeviceType,
            };

            console.log('[VideoCall] 🚀 About to make POST request to /online-checkin/record-start');
            console.log('[VideoCall] Request data:', recordData);

            axiosInstance.post('/online-checkin/record-start', recordData)
                .then((response) => {
                    console.log('[VideoCall] ✅ Call start recorded successfully - Response:', response.data);
                    callRecordedRef.current = true;
                })
                .catch(error => {
                    console.error('[VideoCall] ❌ Failed to record call start - Error:', error);
                    console.error('[VideoCall] Error response:', error.response?.data);
                    console.error('[VideoCall] Error status:', error.response?.status);
                    console.error('[VideoCall] Request data was:', recordData);

                    // Don't block the call if recording fails
                    console.warn('[VideoCall] ⚠️ Continuing call despite recording failure');
                });
        } else {
            console.log('[VideoCall] Record start conditions not met:', {
                hasCallId: !!callId,
                hasRoom: !!room,
                participantsCount: room?.participants.size || 0,
                alreadyRecorded: callRecordedRef.current
            });
        }
    }, [callId, room]);

    const getDeviceIdFromStorage = () => {
        const guestData = localStorage.getItem('guest_data') || localStorage.getItem('guestDevice');
        if (guestData) {
            try {
                const parsed = JSON.parse(guestData);
                return parsed.deviceId || parsed.guestId || '';
            } catch (e) {
                console.error('[VideoCall] Error parsing guest data:', e);
                return '';
            }
        }
        return '';
    };

    // Record call end when room disconnects
    useEffect(() => {
        return () => {
            if (callId && callRecordedRef.current) {
                // Always get fresh deviceId from storage
                let deviceId = deviceIdRef.current || getDeviceIdFromStorage();

                console.log('[VideoCall] Recording call end with deviceId:', deviceId);

                if (!deviceId) {
                    console.error('[VideoCall] No deviceId available for recording call end');
                    return;
                }

                axiosInstance.post('/online-checkin/end-video-call', {
                    callId,
                    deviceId
                }).then(() => {
                    console.log('[VideoCall] Call end recorded successfully');
                }).catch(error => {
                    console.error('[VideoCall] Failed to record call end:', error);
                });
            }
        };
    }, [callId]);

    const initializeTwilioVideo = async () => {
        try {
            setConnectionStatus('Connecting to video room...')
            setError('')

            // Use operator token (you could determine this based on user type)
            const token = roomData?.operatorToken || roomData?.guestToken
            const roomName = roomData?.roomName

            if (!token || !roomName) {
                throw new Error('Missing token or room name')
            }

            console.log('🎥 [VideoCall] Connecting to room with token...')

            // Connect to Twilio Video room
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
            })

            console.log('✅ [VideoCall] Connected to Twilio room:', twilioRoom.name)
            setRoom(twilioRoom)
            setIsConnected(true)
            setConnectionStatus('Connected to video room')

            // Handle local participant (yourself)
            handleLocalParticipant(twilioRoom)

            // Handle existing remote participants
            twilioRoom.participants.forEach(handleRemoteParticipant)

            // Handle new participants joining
            twilioRoom.on('participantConnected', handleRemoteParticipant)
            twilioRoom.on('participantDisconnected', handleParticipantDisconnected)

            // Handle room events
            twilioRoom.on('disconnected', handleRoomDisconnected)

        } catch (error: unknown) {
            console.error('❌ [VideoCall] Error connecting to Twilio Video:', error)

            let errorMessage = 'Failed to connect to video room'

            if (
                typeof error === 'object' &&
                error !== null &&
                'message' in error &&
                typeof (error as { message: string }).message === 'string'
            ) {
                const err = error as { message: string; name?: string };
                if (err.message.includes('token')) {
                    errorMessage = 'Invalid access token. Please try again.'
                } else if (err.message.includes('room')) {
                    errorMessage = 'Room not found or expired.'
                } else if ('name' in err && err.name === 'NotAllowedError') {
                    errorMessage = 'Camera and microphone access denied. Please allow access and try again.'
                } else {
                    errorMessage = err.message
                }
            }

            setError(errorMessage)
            setConnectionStatus('Failed to connect')
        }
    }

    const handleLocalParticipant = (twilioRoom: Room) => {
        const localParticipant = twilioRoom.localParticipant
        console.log('🎥 [VideoCall] Local participant:', localParticipant.identity)

        // Attach local video tracks
        localParticipant.videoTracks.forEach(publication => {
            if (publication.track && localVideoRef.current) {
                const videoElement = publication.track.attach()
                localVideoRef.current.appendChild(videoElement)
            }
        })

        // Store local tracks
        const tracks: LocalTrack[] = []
        localParticipant.audioTracks.forEach(publication => {
            if (publication.track) tracks.push(publication.track)
        })
        localParticipant.videoTracks.forEach(publication => {
            if (publication.track) tracks.push(publication.track)
        })
        setLocalTracks(tracks)
    }

    const handleRemoteParticipant = (participant: RemoteParticipant) => {
        console.log('👥 [VideoCall] Remote participant connected:', participant.identity)

        setParticipants(prev => new Map(prev.set(participant.sid, participant)))

        // Attach existing tracks
        participant.tracks.forEach(publication => {
            if (publication.isSubscribed && publication.track) {
                attachTrack(publication.track)
            }
        })

        // Handle new tracks
        participant.on('trackSubscribed', (track) => {
            console.log('📹 [VideoCall] Track subscribed:', track.kind)
            attachTrack(track)

          
            if (track.kind === 'data') {
                track.on('message', data => {
                    try {
                        let msg;
                        if (typeof data === 'string') {
                            msg = JSON.parse(data);
                        } else if (data instanceof ArrayBuffer) {
                            const text = new TextDecoder().decode(data);
                            msg = JSON.parse(text);
                        } else {
                            throw new Error('Unknown data type for data track message');
                        }
                        setRemoteSignal(msg); // Save to state for display
                        console.log('[VideoCall] Received data track message:', msg);
                    } catch (e) {
                        console.warn('[VideoCall] Failed to parse data track message:', data);
                    }
                });
            }
        })

        participant.on('trackUnsubscribed', (track) => {
            console.log('📹 [VideoCall] Track unsubscribed:', track.kind)
            detachTrack(track)
        })
    }

    const handleParticipantDisconnected = (participant: RemoteParticipant) => {
        console.log('👋 [VideoCall] Participant disconnected:', participant.identity)
        setParticipants(prev => {
            const newMap = new Map(prev)
            newMap.delete(participant.sid)
            return newMap
        })

        // End call when ANY participant leaves (works for both guest and operator)
        console.log('[VideoCall] Participant left, ending call for remaining participant');
        console.log('[VideoCall] Disconnected participant identity:', participant.identity);
        console.log('[VideoCall] Local participant identity:', room?.localParticipant.identity);

        // End the call regardless of who left
        setTimeout(() => {
            endCall();
        }, 1000); // Small delay to ensure proper cleanup
    }

    const handleRoomDisconnected = () => {
        console.log('📞 [VideoCall] Room disconnected')
        setIsConnected(false)
        setRoom(null)
        cleanup()
    }

    const attachTrack = (track: Track) => {
        if (track.kind === 'video' && remoteVideoRef.current) {
            // Cast to VideoTrack to use attach()
            const videoTrack = track as import('twilio-video').LocalVideoTrack | import('twilio-video').RemoteVideoTrack;
            const videoElement = videoTrack.attach();
            videoElement.style.width = '100%'
            videoElement.style.height = '100%'
            videoElement.style.objectFit = 'cover'
            remoteVideoRef.current.innerHTML = '' // Clear previous content
            remoteVideoRef.current.appendChild(videoElement)
        } else if (track.kind === 'audio') {
            // Cast to LocalAudioTrack or RemoteAudioTrack to use attach()
            const audioTrack = track as import('twilio-video').LocalAudioTrack | import('twilio-video').RemoteAudioTrack;
            const audioElement = audioTrack.attach();
            document.body.appendChild(audioElement)
        }
    }

    const detachTrack = (track: unknown) => {
        if (
            track &&
            typeof track === 'object' &&
            typeof (track as { detach?: unknown }).detach === 'function'
        ) {
            (track as { detach: () => HTMLElement[] }).detach().forEach((element: HTMLElement) => {
                element.remove()
            })
        }
    }

    const cleanup = () => {
        console.log('🧹 [VideoCall] Cleaning up Twilio Video connection')
        if (room) {
            room.disconnect()
        }
        localTracks.forEach(track => {
            if (
                track &&
                typeof track === 'object' &&
                typeof (track as { stop?: unknown }).stop === 'function'
            ) {
                (track as { stop: () => void }).stop()
            }
        })
        setLocalTracks([])
        setParticipants(new Map())
    }

    // const toggleMute = () => {
    //     if (room?.localParticipant) {
    //         room.localParticipant.audioTracks.forEach(publication => {
    //             if (publication.track) {
    //                 if (!isMuted) {
    //                     // Stop and unpublish audio track
    //                     publication.track.stop();
    //                     room.localParticipant.unpublishTrack(publication.track);
    //                 } else {
    //                     // Re-enable audio by creating a new track
    //                     navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    //                         const audioTrack = stream.getAudioTracks()[0];
    //                         room.localParticipant.publishTrack(audioTrack);
    //                     });
    //                 }
    //             }
    //         });
    //         setIsMuted(!isMuted);
    //         console.log('🔊 [VideoCall] Audio', !isMuted ? 'muted' : 'unmuted');
    //     }
    // }
    const toggleMute = () => {
        if (!room?.localParticipant) return;

        // audioTracks is a Map, so iterate over values
        room.localParticipant.audioTracks.forEach(publication => {
            const track = publication.track;
            if (!track) return; // skip if no track

            if (!isMuted) {
                track.disable(); // Mute (send silent audio)
            } else {
                track.enable(); // Unmute (resume audio)
            }
        });

        setIsMuted(!isMuted);
        console.log('🔊 [VideoCall] Audio', !isMuted ? 'muted' : 'unmuted');
    };

    const toggleVideo = async () => {
        if (room?.localParticipant) {
            // Find the first video track publication
            const videoPublications = Array.from(room.localParticipant.videoTracks.values());
            const publication = videoPublications[0];

            if (isVideoOn) {
                // Stop and unpublish video track
                if (publication && publication.track) {
                    publication.track.stop();
                    room.localParticipant.unpublishTrack(publication.track);
                }
                if (localVideoRef.current) localVideoRef.current.innerHTML = '';
                setIsVideoOn(false);
                console.log('📹 [VideoCall] Video disabled');
            } else {
                // Only create and publish a new video track if there are no video tracks published
                if (!videoPublications.length || !videoPublications.some(pub => pub.track)) {
                    try {
                        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                        const videoTrack = stream.getVideoTracks()[0];
                        await room.localParticipant.publishTrack(videoTrack);
                        // Attach the new video track to the local video element
                        if (localVideoRef.current) {
                            localVideoRef.current.innerHTML = '';
                            const videoElement = document.createElement('video');
                            videoElement.srcObject = new MediaStream([videoTrack]);
                            videoElement.autoplay = true;
                            videoElement.muted = true;
                            videoElement.style.width = '100%';
                            videoElement.style.height = '100%';
                            videoElement.style.objectFit = 'cover';
                            localVideoRef.current.appendChild(videoElement);
                        }
                        setIsVideoOn(true);
                        console.log('📹 [VideoCall] Video enabled and published');
                    } catch (err) {
                        console.error('❌ [VideoCall] Error enabling video:', err);
                    }
                } else {
                    // If a video track is already published, just enable and attach it
                    if (publication && publication.track) {
                        publication.track.enable();
                        if (localVideoRef.current) {
                            localVideoRef.current.innerHTML = '';
                            const videoElement = publication.track.attach();
                            videoElement.style.width = '100%';
                            videoElement.style.height = '100%';
                            videoElement.style.objectFit = 'cover';
                            localVideoRef.current.appendChild(videoElement);
                        }
                        setIsVideoOn(true);
                        console.log('📹 [VideoCall] Video enabled');
                    }
                }
            }
        }
    }

    const endCall = () => {
        console.log('📞 [VideoCall] Ending call');
        // Always get deviceId before cleanup
        let deviceId = deviceIdRef.current || getDeviceIdFromStorage();
        console.log('[VideoCall] endCall() - deviceId:', deviceId);

        if (callId && deviceId) {
            axiosInstance.post('/online-checkin/end-video-call', { callId, deviceId })
                .then(() => {
                    console.log('[VideoCall] Call end recorded successfully (manual end)');
                })
                .catch(error => {
                    console.error('[VideoCall] Failed to record call end (manual end):', error);
                });
        } else {
            console.warn('[VideoCall] endCall() - Missing callId or deviceId, not recording call end');
        }

        cleanup();
        window.location.href = '/home';
    }

    const retryConnection = () => {
        setError('')
        initializeTwilioVideo()
    }

    return (
        <div className="w-full h-full">
            {/* Remote Signal Display */}
            {remoteSignal && (
                <div className="mt-2 mb-2 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-lg z-30 relative">
                    <strong>Remote Signal:</strong> {JSON.stringify(remoteSignal)}
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold">Connection Error</h3>
                            <p className="text-sm">{error}</p>
                        </div>
                        <button
                            onClick={retryConnection}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {/* Video Container - Uses full height of parent container */}
            <div className="relative bg-gray-900 rounded-lg shadow-xl overflow-hidden h-full w-full">
                {participants.size === 0 ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 relative">
                        <div ref={localVideoRef} className="w-full h-full" />
                        
                        {/* Operator Label */}
                        <div className="absolute top-6 left-6 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg font-medium">
                            You (Operator)
                        </div>
                        
                        {/* Waiting Message */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40">
                            <div className="text-center text-white p-8 rounded-xl bg-black bg-opacity-60 backdrop-blur-sm">
                                <div className="animate-pulse mb-6">
                                    <svg className="w-16 h-16 mx-auto text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold mb-2">Waiting for guest to join...</h3>
                                <p className="text-gray-300">The call will begin once the guest connects</p>
                            </div>
                        </div>
                        
                        {/* Controls - Responsive */}
                        <div className="absolute bottom-2 sm:bottom-4 lg:bottom-6 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-black bg-opacity-80 backdrop-blur-sm px-3 py-2 sm:px-4 sm:py-3 lg:px-6 lg:py-4 rounded-lg lg:rounded-xl flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
                                <button
                                    onClick={toggleMute}
                                    disabled={!isConnected || !!error}
                                    className={`p-2 sm:p-3 rounded-full transition-all ${isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'} text-white disabled:opacity-50`}
                                    title={isMuted ? "Unmute" : "Mute"}
                                >
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 10v2a7 7 0 01-14 0v-2" />
                                        <line x1="12" y1="19" x2="12" y2="23" />
                                        <line x1="8" y1="23" x2="16" y2="23" />
                                    </svg>
                                </button>
                                <button
                                    onClick={toggleVideo}
                                    disabled={!isConnected || !!error}
                                    className={`p-2 sm:p-3 rounded-full transition-all ${!isVideoOn ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'} text-white disabled:opacity-50`}
                                    title={isVideoOn ? "Turn off video" : "Turn on video"}
                                >
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 7a2 2 0 00-2 2v6a2 2 0 002 2h8a2 2 0 002-2V9a2 2 0 00-2-2H5z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={endCall}
                                    className="bg-red-600 text-white px-3 py-2 sm:px-4 sm:py-2 lg:px-6 lg:py-3 rounded-full hover:bg-red-700 transition-all flex items-center gap-1 sm:gap-2 font-medium text-xs sm:text-sm lg:text-base"
                                >
                                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 6.707 6.293a1 1 0 00-1.414 1.414L8.586 11l-3.293 3.293a1 1 0 001.414 1.414L10 12.414l3.293 3.293a1 1 0 001.414-1.414L11.414 11l3.293-3.293z" clipRule="evenodd" />
                                    </svg>
                                    <span className="hidden sm:inline">End Call</span>
                                    <span className="sm:hidden">End</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full relative">
                        <div ref={remoteVideoRef} className="w-full h-full" />
                        
                        {/* Guest Label */}
                        <div className="absolute top-6 left-6 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg font-medium">
                            Guest
                        </div>
                        
                        {/* Local Video PiP */}
                        <div className="absolute top-6 right-6 w-64 h-48 bg-gray-800 rounded-lg overflow-hidden shadow-2xl border-2 border-white border-opacity-20">
                            <div ref={localVideoRef} className="w-full h-full" />
                            <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm font-medium">
                                You
                            </div>
                        </div>
                        
                        {/* Controls - Responsive */}
                        <div className="absolute bottom-2 sm:bottom-4 lg:bottom-6 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-black bg-opacity-80 backdrop-blur-sm px-3 py-2 sm:px-4 sm:py-3 lg:px-6 lg:py-4 rounded-lg lg:rounded-xl flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
                                <button
                                    onClick={toggleMute}
                                    disabled={!isConnected || !!error}
                                    className={`p-2 sm:p-3 rounded-full transition-all ${isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'} text-white disabled:opacity-50`}
                                    title={isMuted ? "Unmute" : "Mute"}
                                >
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 10v2a7 7 0 01-14 0v-2" />
                                        <line x1="12" y1="19" x2="12" y2="23" />
                                        <line x1="8" y1="23" x2="16" y2="23" />
                                    </svg>
                                </button>
                                <button
                                    onClick={toggleVideo}
                                    disabled={!isConnected || !!error}
                                    className={`p-2 sm:p-3 rounded-full transition-all ${!isVideoOn ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'} text-white disabled:opacity-50`}
                                    title={isVideoOn ? "Turn off video" : "Turn on video"}
                                >
                                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 7a2 2 0 00-2 2v6a2 2 0 002 2h8a2 2 0 002-2V9a2 2 0 00-2-2H5z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={endCall}
                                    className="bg-red-600 text-white px-3 py-2 sm:px-4 sm:py-2 lg:px-6 lg:py-3 rounded-full hover:bg-red-700 transition-all flex items-center gap-1 sm:gap-2 font-medium text-xs sm:text-sm lg:text-base"
                                >
                                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 6.707 6.293a1 1 0 00-1.414 1.414L8.586 11l-3.293 3.293a1 1 0 001.414 1.414L10 12.414l3.293 3.293a1 1 0 001.414-1.414L11.414 11l3.293-3.293z" clipRule="evenodd" />
                                    </svg>
                                    <span className="hidden sm:inline">End Call</span>
                                    <span className="sm:hidden">End</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
});

export default VideoCall;


