import axiosInstance from '@/libs/axios';

export interface SendNotificationRequest {
  fcm_token: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export const notificationsApi = {
  sendNotification: (data: SendNotificationRequest) => 
    axiosInstance.post('/notifications/send', data),
  
  testNotification: (data: { token: string; message?: string }) => 
    axiosInstance.post('/notifications/test', data),
};
