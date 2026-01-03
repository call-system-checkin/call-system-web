import axiosInstance from '@/libs/axios';

export interface LoginOperatorRequest {
  email: string;
  password: string;
  fcmToken?: string;
}

export interface RegisterOperatorRequest {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  department?: string;
}

export interface AuthResponse {
  success: boolean;
  code: number;
  message: string;
  data: {
    tokens: {
      access_token: string;
      refresh_token: string;
    };
    user: { id: string; [key: string]: unknown };
  };
}

export const authApi = {
  // Operator auth
  loginOperator: (data: LoginOperatorRequest) => 
    axiosInstance.post<AuthResponse>('/auth/login/operator', data),
  
  registerOperator: (data: RegisterOperatorRequest) => 
    axiosInstance.post('/auth/register/operator', data),
  
  // Guest auth
  loginGuest: (data: { email: string; password: string }) => 
    axiosInstance.post('/auth/login/guest', data),
  
  registerGuest: (data: { name: string; email?: string; password?: string; language?: string }) =>
    axiosInstance.post('/auth/register/guest', data),
  
  // Token management
  refreshToken: (data: { token: string }) => 
    axiosInstance.post('/auth/refresh', { refresh_token: data.token }),
  
  updateFcmToken: (data: { fcm_token: string }) => 
    axiosInstance.post('/auth/fcm-token', data),
};
