'use client'

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import axiosInstance from '@/libs/axios';
import LandingPage from "./landing/page"

export default function Page() {
  const searchParams = useSearchParams();
  const deviceToken = searchParams.get('device');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message?: string; data?: any; error?: string } | null>(null);

  useEffect(() => {
    if (!deviceToken) return;
    
    setLoading(true);
    console.log('Raw device token from URL:', deviceToken);
    
    // Decode the URL-encoded token
    const decodedToken = decodeURIComponent(deviceToken);
    console.log('Decoded token:', decodedToken);
    
    // SECURITY VALIDATION: Check token format before sending to backend
    if (!decodedToken.includes(':') || decodedToken.split(':').length !== 2) {
      console.error('❌ SECURITY: Invalid token format - missing colon separator');
      setResult({ success: false, error: 'Invalid device authentication token format' });
      setLoading(false);
      return;
    }
    
    const parts = decodedToken.split(':');
    const ivPart = parts[0];
    const encryptedPart = parts[1];
    
    // Validate IV part (should be 32 hex characters)
    if (ivPart.length !== 32) {
      console.error('❌ SECURITY: Invalid IV length -', ivPart.length);
      setResult({ success: false, error: 'Invalid device token - corrupted IV' });
      setLoading(false);
      return;
    }
    
    // Validate encrypted part (should be at least 64 characters)
    if (encryptedPart.length < 64) {
      console.error('❌ SECURITY: Encrypted payload too short -', encryptedPart.length);
      setResult({ success: false, error: 'Invalid device token - corrupted payload' });
      setLoading(false);
      return;
    }
    
    // Validate hex encoding
    if (!/^[0-9a-fA-F]+$/.test(ivPart)) {
      console.error('❌ SECURITY: IV not valid hex');
      setResult({ success: false, error: 'Invalid device token - corrupted IV encoding' });
      setLoading(false);
      return;
    }
    
    if (!/^[0-9a-fA-F]+$/.test(encryptedPart)) {
      console.error('❌ SECURITY: Encrypted part not valid hex');
      setResult({ success: false, error: 'Invalid device token - corrupted payload encoding' });
      setLoading(false);
      return;
    }
    
    console.log('✅ SECURITY: Token format validation passed');
    console.log('IV length:', ivPart.length, 'Payload length:', encryptedPart.length);
    
    axiosInstance.post('online-checkin/auth/validate', {
      encrypted_token: decodedToken
    })
      .then(res => {
        console.log('Backend response:', res.data);
        setResult(res.data as { success: boolean; message?: string; data?: any; error?: string });
        setLoading(false);
      })
      .catch(err => {
        console.error('Request failed:', err);
        console.error('Error response:', err?.response?.data);
        setResult({ success: false, error: err?.response?.data?.error || 'Unknown error' });
        setLoading(false);
      });
  }, [deviceToken]);

  // If there's a device token, show device authentication UI
  if (deviceToken) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-white shadow rounded p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold mb-4 text-center">Device Authentication</h2>
          {loading ? (
            <div className="text-center text-gray-500">Validating device...</div>
          ) : result?.success ? (
            <div className="text-green-600 text-center">
              <div className="mb-2">✅ Device authenticated successfully!</div>
              <div className="text-sm text-gray-700 mb-2">Device Name: <b>{result.data?.device_info?.device_name}</b></div>
              <div className="text-sm text-gray-700 mb-2">Registered By: <b>{result.data?.device_info?.registered_by}</b></div>
              <div className="text-sm text-gray-700 mb-2">Session Token: <span className="break-all">{result.data?.session_token}</span></div>
              <div className="mt-4 text-xs text-gray-400">You can now use your device.</div>
            </div>
          ) : (
            <div className="text-red-600 text-center">
              <div className="mb-2">❌ Device authentication failed.</div>
              <div className="text-sm">{result?.error || 'Unknown error'}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Normal landing page when no device token
  return (
    <div className="w-full h-full bg-gray-50 flex items-center justify-center">
      <LandingPage />
    </div>
  )
}