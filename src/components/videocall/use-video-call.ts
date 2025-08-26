// import { useEffect, useState, useRef } from 'react';
// import { connect, Room, RemoteParticipant, LocalTrack, Track } from 'twilio-video';
// import axiosInstance from '@/libs/axios';

// export function useVideoCall(callId?: string, roomData?: {
//     roomName: string;
//     operatorToken: string;
//     guestToken: string;
// }) {
//     const [room, setRoom] = useState<Room | null>(null);
//     const [isConnected, setIsConnected] = useState(false);
//     const [localTracks, setLocalTracks] = useState<LocalTrack[]>([]);
//     const [isMuted, setIsMuted] = useState(false);
//     const [isVideoOn, setIsVideoOn] = useState(true);
//     const [connectionStatus, setConnectionStatus] = useState('Initializing...');
//     const [error, setError] = useState('');
//     const [participants, setParticipants] = useState<Map<string, RemoteParticipant>>(new Map());
//     const [remoteSignal, setRemoteSignal] = useState<any>(null);

//     const localVideoRef = useRef<HTMLDivElement>(null);
//     const remoteVideoRef = useRef<HTMLDivElement>(null);
//     const callRecordedRef = useRef(false);
//     const deviceIdRef = useRef<string>('');

//     useEffect(() => {
//         if (callId && roomData) {
//             initializeTwilioVideo();
//         }
//         return () => {
//             cleanup();
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [callId, roomData]);

//     useEffect(() => {
//         if (
//             callId &&
//             room &&
//             room.participants.size > 0 &&
//             !callRecordedRef.current
//         ) {
//             let operatorId = '';
//             let guestDeviceType = '';
//             let deviceId = '';

//             const guestData = localStorage.getItem('guest_data') || localStorage.getItem('guestDevice');
//             if (guestData) {
//                 try {
//                     const parsed = JSON.parse(guestData);
//                     deviceId = parsed.deviceId || parsed.guestId || '';
//                     guestDeviceType = parsed.deviceType || '';
//                 } catch (e) {}
//             }
//             if (!deviceId) {
//                 deviceId = localStorage.getItem('guestId') || '';
//             }
//             room.participants.forEach(p => {
//                 if (p.identity.startsWith('operator')) operatorId = p.identity;
//             });
//             if (room.localParticipant.identity.startsWith('operator')) operatorId = room.localParticipant.identity;

//             if (!deviceId || !operatorId) return;
//             deviceIdRef.current = deviceId;

//             const recordData = {
//                 callId,
//                 deviceId,
//                 operatorId,
//                 guestDeviceType,
//             };

//             axiosInstance.post('/rooms/record-start', recordData)
//                 .then(() => {
//                     callRecordedRef.current = true;
//                 })
//                 .catch(() => {});
//         }
//     }, [callId, room]);

//     const getDeviceIdFromStorage = () => {
//         const guestData = localStorage.getItem('guest_data') || localStorage.getItem('guestDevice');
//         if (guestData) {
//             try {
//                 const parsed = JSON.parse(guestData);
//                 return parsed.deviceId || parsed.guestId || '';
//             } catch (e) {
//                 return '';
//             }
//         }
//         return '';
//     };

//     useEffect(() => {
//         return () => {
//             if (callId && callRecordedRef.current) {
//                 let deviceId = deviceIdRef.current || getDeviceIdFromStorage();
//                 if (!deviceId) return;
//                 axiosInstance.post('/rooms/record-end', {
//                     callId,
//                     deviceId
//                 }).catch(() => {});
//             }
//         };
//     }, [callId]);

//     const initializeTwilioVideo = async () => {
//         try {
//             setConnectionStatus('Connecting to video room...');
//             setError('');
//             const token = roomData?.operatorToken || roomData?.guestToken;
//             const roomName = roomData?.roomName;
//             if (!token || !roomName) throw new Error('Missing token or room name');
//             const twilioRoom = await connect(token, {
//                 name: roomName,
//                 audio: true,
//                 video: { width: 640, height: 480, frameRate: 24 },
//                 bandwidthProfile: {
//                     video: {
//                         mode: 'collaboration',
//                         maxTracks: 10,
//                         renderDimensions: {
//                             high: { height: 720, width: 1280 },
//                             standard: { height: 480, width: 640 },
//                             low: { height: 240, width: 320 }
//                         }
//                     }
//                 },
//                 dominantSpeaker: true,
//                 maxAudioBitrate: 16000,
//                 maxVideoBitrate: 2400000,
//                 preferredVideoCodecs: ['VP8', 'H264'],
//                 logLevel: 'warn'
//             });
//             setRoom(twilioRoom);
//             setIsConnected(true);
//             setConnectionStatus('Connected to video room');
//             handleLocalParticipant(twilioRoom);
//             twilioRoom.participants.forEach(handleRemoteParticipant);
//             twilioRoom.on('participantConnected', handleRemoteParticipant);
//             twilioRoom.on('participantDisconnected', handleParticipantDisconnected);
//             twilioRoom.on('disconnected', handleRoomDisconnected);
//         } catch (error: any) {
//             let errorMessage = 'Failed to connect to video room';
//             if (error?.message) {
//                 if (error.message.includes('token')) errorMessage = 'Invalid access token. Please try again.';
//                 else if (error.message.includes('room')) errorMessage = 'Room not found or expired.';
//                 else errorMessage = error.message;
//             }
//             setError(errorMessage);
//             setConnectionStatus('Failed to connect');
//         }
//     };

//     const handleLocalParticipant = (twilioRoom: Room) => {
//         const localParticipant = twilioRoom.localParticipant;
//         localParticipant.videoTracks.forEach(publication => {
//             if (publication.track && localVideoRef.current) {
//                 const videoElement = publication.track.attach();
//                 localVideoRef.current.appendChild(videoElement);
//             }
//         });
//         const tracks: LocalTrack[] = [];
//         localParticipant.audioTracks.forEach(publication => {
//             if (publication.track) tracks.push(publication.track);
//         });
//         localParticipant.videoTracks.forEach(publication => {
//             if (publication.track) tracks.push(publication.track);
//         });
//         setLocalTracks(tracks);
//     };

//     const handleRemoteParticipant = (participant: RemoteParticipant) => {
//         setParticipants(prev => new Map(prev.set(participant.sid, participant)));
//         participant.tracks.forEach(publication => {
//             if (publication.isSubscribed && publication.track) {
//                 attachTrack(publication.track);
//             }
//         });
//         participant.on('trackSubscribed', (track) => {
//             attachTrack(track);
//             if (track.kind === 'data') {
//                 track.on('message', data => {
//                     try {
//                         let msg;
//                         if (typeof data === 'string') {
//                             msg = JSON.parse(data);
//                         } else if (data instanceof ArrayBuffer) {
//                             const text = new TextDecoder().decode(data);
//                             msg = JSON.parse(text);
//                         }
//                         setRemoteSignal(msg);
//                     } catch (e) {}
//                 });
//             }
//         });
//         participant.on('trackUnsubscribed', (track) => {
//             detachTrack(track);
//         });
//     };

//     const handleParticipantDisconnected = (participant: RemoteParticipant) => {
//         setParticipants(prev => {
//             const newMap = new Map(prev);
//             newMap.delete(participant.sid);
//             return newMap;
//         });
//         setTimeout(() => {
//             endCall();
//         }, 1000);
//     };

//     const handleRoomDisconnected = () => {
//         setIsConnected(false);
//         setRoom(null);
//         cleanup();
//     };

//     const attachTrack = (track: Track) => {
//         if (track.kind === 'video' && remoteVideoRef.current) {
//             const videoTrack = track as import('twilio-video').LocalVideoTrack | import('twilio-video').RemoteVideoTrack;
//             const videoElement = videoTrack.attach();
//             videoElement.style.width = '100%';
//             videoElement.style.height = '100%';
//             videoElement.style.objectFit = 'cover';
//             remoteVideoRef.current.innerHTML = '';
//             remoteVideoRef.current.appendChild(videoElement);
//         } else if (track.kind === 'audio') {
//             const audioTrack = track as import('twilio-video').LocalAudioTrack | import('twilio-video').RemoteAudioTrack;
//             const audioElement = audioTrack.attach();
//             document.body.appendChild(audioElement);
//         }
//     };

//     const detachTrack = (track: unknown) => {
//         if (
//             track &&
//             typeof track === 'object' &&
//             typeof (track as { detach?: unknown }).detach === 'function'
//         ) {
//             (track as { detach: () => HTMLElement[] }).detach().forEach((element: HTMLElement) => {
//                 element.remove();
//             });
//         }
//     };

//     const cleanup = () => {
//         if (room) {
//             room.disconnect();
//         }
//         localTracks.forEach(track => {
//             if (
//                 track &&
//                 typeof track === 'object' &&
//                 typeof (track as { stop?: unknown }).stop === 'function'
//             ) {
//                 (track as { stop: () => void }).stop();
//             }
//         });
//         setLocalTracks([]);
//         setParticipants(new Map());
//     };

//     const toggleMute = () => {
//         if (!room?.localParticipant) return;
//         room.localParticipant.audioTracks.forEach(publication => {
//             const track = publication.track;
//             if (!track) return;
//             if (!isMuted) track.disable();
//             else track.enable();
//         });
//         setIsMuted(!isMuted);
//     };

//     const toggleVideo = async () => {
//         if (room?.localParticipant) {
//             const videoPublications = Array.from(room.localParticipant.videoTracks.values());
//             const publication = videoPublications[0];
//             if (isVideoOn) {
//                 if (publication && publication.track) {
//                     publication.track.stop();
//                     room.localParticipant.unpublishTrack(publication.track);
//                 }
//                 if (localVideoRef.current) localVideoRef.current.innerHTML = '';
//                 setIsVideoOn(false);
//             } else {
//                 if (!videoPublications.length || !videoPublications.some(pub => pub.track)) {
//                     try {
//                         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//                         const videoTrack = stream.getVideoTracks()[0];
//                         await room.localParticipant.publishTrack(videoTrack);
//                         if (localVideoRef.current) {
//                             localVideoRef.current.innerHTML = '';
//                             const videoElement = document.createElement('video');
//                             videoElement.srcObject = new MediaStream([videoTrack]);
//                             videoElement.autoplay = true;
//                             videoElement.muted = true;
//                             videoElement.style.width = '100%';
//                             videoElement.style.height = '100%';
//                             videoElement.style.objectFit = 'cover';
//                             localVideoRef.current.appendChild(videoElement);
//                         }
//                         setIsVideoOn(true);
//                     } catch (err) {}
//                 } else {
//                     if (publication && publication.track) {
//                         publication.track.enable();
//                         if (localVideoRef.current) {
//                             localVideoRef.current.innerHTML = '';
//                             const videoElement = publication.track.attach();
//                             videoElement.style.width = '100%';
//                             videoElement.style.height = '100%';
//                             videoElement.style.objectFit = 'cover';
//                             localVideoRef.current.appendChild(videoElement);
//                         }
//                         setIsVideoOn(true);
//                     }
//                 }
//             }
//         }
//     };

//     const endCall = () => {
//         let deviceId = deviceIdRef.current || getDeviceIdFromStorage();
//         if (callId && deviceId) {
//             axiosInstance.post('/rooms/record-end', { callId, deviceId }).catch(() => {});
//         }
//         cleanup();
//         window.location.href = '/home';
//     };

//     const retryConnection = () => {
//         setError('');
//         initializeTwilioVideo();
//     };

//     return {
//         room,
//         isConnected,
//         localTracks,
//         isMuted,
//         isVideoOn,
//         connectionStatus,
//         error,
//         participants,
//         remoteSignal,
//         localVideoRef,
//         remoteVideoRef,
//         toggleMute,
//         toggleVideo,
//         endCall,
//         retryConnection,
//     };
// }
