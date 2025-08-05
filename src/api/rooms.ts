import axiosInstance from '@/libs/axios';

export interface CreateRoomRequest {
  guestId: string;
  guestInfo?: {
    name: string;
    language: string;
    fcmToken: string;
    deviceType: string;
  };
}

export interface CreateRoomResponse {
  success: boolean;
  room: { uniqueName: string };
  callId?: string;
  tokens: { guestToken: string; operatorToken: string };
}

export interface JoinRoomRequest {
  roomName: string;
  identity: string;
  userType: 'operator' | 'guest';
}

export interface CallHistoryItem {
  callId: string;
  guestId: string;
  operatorId: string;
  startedAt: string;
  endedAt?: string;
  status: string;
  guestDeviceType?: string;
  guestFcmToken?: string;
}

export const roomsApi = {
  // Room management
  createRoom: (data: CreateRoomRequest) => 
    axiosInstance.post<CreateRoomResponse>('/rooms/create', data),
  
  joinRoom: (data: JoinRoomRequest) => 
    axiosInstance.post('/rooms/join', data),
  
  getRoomDetails: (callId: string) => 
    axiosInstance.get(`/rooms/${callId}`),
  
  endRoom: (data: { roomName: string; reason?: string }) => 
    axiosInstance.post('/rooms/end-room', data),
  
  // Call management
  recordCallStart: (data: { callId: string; guestId: string; operatorId: string; guestDeviceType?: string }) => 
    axiosInstance.post('/rooms/record-start', data),
  
  recordCallEnd: (data: { callId: string }) => 
    axiosInstance.post('/rooms/record-end', data),
  
  declineCall: (data: { callId: string }) => 
    axiosInstance.post('/rooms/decline', data),
  
  // Guest info
  getGuestInfo: (callId: string) => 
    axiosInstance.get(`/rooms/guest-info/${callId}`),
  
  // Call history
  getCallHistory: (params: { take?: number; skip?: number } = {}) => 
    axiosInstance.get<{ success: boolean; history: CallHistoryItem[] }>('/rooms/history', { params }),
  
  softDeleteHistory: (id: string) => 
    axiosInstance.delete(`/rooms/history/${id}/soft-delete`),
  
  hardDeleteHistory: (id: string) => 
    axiosInstance.delete(`/rooms/history/${id}/hard-delete`),
};
