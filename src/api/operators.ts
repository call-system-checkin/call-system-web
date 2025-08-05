import axiosInstance from '@/libs/axios';

export interface OperatorProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  department?: string;
  fcmTokens: string[];
}

export const operatorsApi = {
  getProfile: () => 
    axiosInstance.get<{ success: boolean; data: OperatorProfile }>('/operators/profile'),
  
  updateProfile: (data: Partial<OperatorProfile>) => 
    axiosInstance.put('/operators/profile', data),
  
  updateFcmToken: (data: { fcm_token: string }) => 
    axiosInstance.post('/operators/fcm-token', data),
  
  getAvailableOperators: () => 
    axiosInstance.get('/operators/available'),
};
