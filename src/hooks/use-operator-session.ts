'use client'

import { useEffect, useState } from 'react';
import { useFCM } from './use-fcm';
import axiosInstance from '@/libs/axios';

export function useOperatorSession() {
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [isRegistered, setIsRegistered] = useState(false);
  const fcm = useFCM();

  // Detect device info
  const getDeviceInfo = () => {
    const ua = navigator.userAgent;
    let deviceType: 'desktop' | 'laptop' | 'tablet' | 'mobile' = 'desktop';
    
    if (/tablet|ipad/i.test(ua)) {
      deviceType = 'tablet';
    } else if (/mobile|phone/i.test(ua)) {
      deviceType = 'mobile';
    } else if (/windows|mac|linux/i.test(ua)) {
      deviceType = 'desktop';
    }

    return {
      type: deviceType,
      browser: navigator.userAgent.split(' ').slice(-2)[0] || 'unknown',
      os: navigator.platform || 'unknown',
      userAgent: navigator.userAgent
    };
  };

  // Register session on login
  const registerSession = async () => {
    try {
      const fcmToken = await fcm.getFCMToken();
      const deviceInfo = getDeviceInfo();

      const response = await axiosInstance.post('/operators/browser/register-session', {
        sessionId,
        deviceInfo,
        fcmToken
      });

      const data = response.data as { success: boolean };

      if (data.success) {
        setIsRegistered(true);
        console.log('✅ Operator session registered:', sessionId);
        
        // Start heartbeat
        startHeartbeat();
      }
    } catch (error) {
      console.error('❌ Failed to register operator session:', error);
    }
  };

  // Send heartbeat every 30 seconds
  const startHeartbeat = () => {
    const interval = setInterval(async () => {
      try {
        await axiosInstance.post(`/operators/browser/heartbeat/${sessionId}`);
      } catch (error) {
        console.error('❌ Heartbeat failed:', error);
        clearInterval(interval);
      }
    }, 30000);

    // Clean up on unmount
    return () => clearInterval(interval);
  };

  // Remove session on logout/close
  const removeSession = async () => {
    try {
      await axiosInstance.delete(`/operators/browser/session/${sessionId}`);
      setIsRegistered(false);
      console.log('✅ Operator session removed:', sessionId);
    } catch (error) {
      console.error('❌ Failed to remove operator session:', error);
    }
  };

  // Auto-register when user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token && !isRegistered) {
      registerSession();
    }

    // Remove session on page unload
    const handleUnload = () => {
      navigator.sendBeacon(`${process.env.NEXT_PUBLIC_API_URL}/operators/browser/session/${sessionId}`, 
        JSON.stringify({ method: 'DELETE' })
      );
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      if (isRegistered) {
        removeSession();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRegistered]);

  return {
    sessionId,
    isRegistered,
    registerSession,
    removeSession
  };
}
