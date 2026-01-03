import axios from "axios";
import { eraseCookie, getCookie, setCookie } from "@/utils/cookies";


const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.kimtry.blog/api";

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach access token & language headers
axiosInstance.interceptors.request.use(
  (config) => {
    // Try localStorage first (for operator login), then fallback to cookies
    const access_token = localStorage.getItem('access_token') || getCookie("access_token");
    const language = localStorage.getItem('language') || getCookie("language") || "en";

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

      // Try localStorage first, then cookies
      const refresh_token = localStorage.getItem('refresh_token') || getCookie("refresh_token");

      if (!refresh_token) {
        // Clear both localStorage and cookies
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        eraseCookie("access_token");
        eraseCookie("refresh_token");
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const response = await axiosInstance.post("/auth/refresh", {
          refresh_token,
        });
        const tokens = (response.data?.data?.tokens ?? {}) as { access_token?: string; refresh_token?: string };

        if (!tokens.access_token) throw new Error('Missing access token on refresh');

        localStorage.setItem('access_token', tokens.access_token);
        if (tokens.refresh_token) {
          localStorage.setItem('refresh_token', tokens.refresh_token);
          setCookie("refresh_token", tokens.refresh_token);
        }
        setCookie("access_token", tokens.access_token);
        axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${tokens.access_token}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Clear both localStorage and cookies
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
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

// export const apiClient = {
//   // Auth endpoints
//   auth: {
//     registerOperator: (data: AuthData) => axiosInstance.post('/auth/register/operator', data),
//     loginOperator: (data: AuthData) => axiosInstance.post('/auth/login/operator', data),
//     registerGuest: (data: AuthData) => axiosInstance.post('/auth/register/guest', data),
//     loginGuest: (data: AuthData) => axiosInstance.post('/auth/login/guest', data),
//     refreshToken: (data: AuthData) => axiosInstance.post('/auth/refresh', data),
//     updateFcmToken: (data: AuthData) => axiosInstance.post('/auth/fcm-token', data),
//   },
  
//   // Notification endpoints
//   notifications: {
//     test: (data: NotificationData) => axiosInstance.post('/notifications/test', data),
//     send: (data: NotificationData) => axiosInstance.post('/notifications/send', data),
//   },
  

// }
