import axios from "axios";
import { eraseCookie, getCookie, setCookie } from "@/utils/cookies";


const API_URL = process.env.NEST_PUBLIC_API_URL || "https://api.kimtry.blog" || "https://563131f98526.ngrok-free.app" || "http://localhost:3000";

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Ensure cookies are sent with requests
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach access token & language headers
axiosInstance.interceptors.request.use(
  (config) => {
    const access_token = getCookie("access_token");
    const language = getCookie("language") || "en";

    if (!config.headers) {
      config.headers = {};
    }

    if (access_token) {
      config.headers["Authorization"] = `Bearer ${access_token}`;
    }

    config.headers["Accept-Language"] = language;

    console.log('🚀 Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
    });

    return config;
  }
);

// Response interceptor - handle 401/403 errors and token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refresh_token = getCookie("refresh_token");

      if (!refresh_token) {
        eraseCookie("access_token");
        eraseCookie("refresh_token");
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const response = await axiosInstance.post("/auth/refresh-token", {
          token: refresh_token, // Updated to send token in the body
        });
        const data = response.data as { access_token: string };

        setCookie("access_token", data.access_token);
        axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${data.access_token}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        eraseCookie("access_token");
        eraseCookie("refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

// Utility functions for common API calls
type AuthData = Record<string, unknown>;
type NotificationData = Record<string, unknown>;

export const apiClient = {
  // Auth endpoints
  auth: {
    registerOperator: (data: AuthData) => axiosInstance.post('/auth/register/operator', data),
    loginOperator: (data: AuthData) => axiosInstance.post('/auth/login/operator', data),
    registerGuest: (data: AuthData) => axiosInstance.post('/auth/register/guest', data),
    loginGuest: (data: AuthData) => axiosInstance.post('/auth/login/guest', data),
    refreshToken: (data: AuthData) => axiosInstance.post('/auth/refresh', data),
    updateFcmToken: (data: AuthData) => axiosInstance.post('/auth/fcm-token', data),
  },
  
  // Notification endpoints
  notifications: {
    test: (data: NotificationData) => axiosInstance.post('/notifications/test', data),
    send: (data: NotificationData) => axiosInstance.post('/notifications/send', data),
  },
  

}
