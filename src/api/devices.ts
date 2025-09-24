import axiosInstance from '@/libs/axios';

const DEVICE_API_KEY = process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key';

export interface RegisterDeviceRequest {
  deviceId: string;
  guestId: string;
  deviceType?: string;
  fcmToken: string;
}

export interface CallBackRequest {
  deviceId?: string;
  fcmToken?: string;
  callId: string;
}

export const devicesApi = {
  // Device management
  registerDevice: (data: RegisterDeviceRequest) => 
    axiosInstance.post('/online-checkin/register_fcm_token', data, {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
  
  getDeviceByGuestId: (guestId: string) => 
    axiosInstance.get(`/device/by-guest/${guestId}`, {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
  
  getAllDevices: () => 
    axiosInstance.get('/online-checkin/all', {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
  
  deleteDevice: (deviceId: string) => 
    axiosInstance.delete(`/device/${deviceId}`, {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
  
  // Call back
  callBackToDevice: (data: CallBackRequest) => 
    axiosInstance.post('/device/call-back', data, {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
  
  callBackToDeviceById: (deviceId: string, data: { callId: string }) => 
    axiosInstance.post(`/device/call-back/${deviceId}`, data, {
      headers: { 'X-API-KEY': DEVICE_API_KEY }
    }),
};
