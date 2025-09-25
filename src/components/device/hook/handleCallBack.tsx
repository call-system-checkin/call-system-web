import axiosInstance from '@/libs/axios';

export interface CallBackDeviceInfo {
  deviceId: string;
  fcmToken: string;
  deviceType?: string;
}

export function useHandleCallBack(setCallBackDeviceInfo: (info: CallBackDeviceInfo | null) => void) {
  const handleCallBackFromDevice = (device: any) => {
    if (device.fcmToken && device.fcmToken !== 'no-fcm-token') {
      setCallBackDeviceInfo({
        deviceId: device.deviceId,
        fcmToken: device.fcmToken,
        deviceType: device.deviceType,
      });
    } else {
      alert('No valid FCM token found for this device.');
    }
  };

  const handleCallBack = async (callBackDeviceInfo: CallBackDeviceInfo | null) => {
    if (!callBackDeviceInfo?.deviceId || !callBackDeviceInfo?.fcmToken) {
      alert('Missing required fields for call back.');
      return;
    }
    const payload = {
      callId: `callback-${Date.now()}`,
      deviceId: callBackDeviceInfo.deviceId,
    };
    interface CallBackResponse {
      success: boolean;
      roomName?: string;
      operatorToken?: string;
      [key: string]: any;
    }

    try {
      const response = await axiosInstance.post<CallBackResponse>('/online-checkin/call-back', payload, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        }
      });
      if (
        response.data?.success &&
        response.data.roomName &&
        !response.data.operatorToken
      ) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const operatorIdentity = user.id || user.email || 'operator';
        const tokenRes = await axiosInstance.post('/online-checkin/join', {
          roomName: response.data.roomName,
          identity: operatorIdentity,
          userType: 'operator'
        });
        if ((tokenRes.data as CallBackResponse)?.success && (tokenRes.data as CallBackResponse).token) {
          window.location.href = `/home/call?room=${response.data.roomName}&token=${(tokenRes.data as CallBackResponse).token}&callId=${payload.callId}`;
        } else {
          alert('Failed to get operator token for room.');
        }
        return;
      }
      if (
        response.data?.success &&
        response.data.roomName &&
        response.data.operatorToken
      ) {
        window.location.href = `/home/call?room=${response.data.roomName}&token=${response.data.operatorToken}&callId=${payload.callId}`;
      } else {
        alert('Call back notification sent but missing operator token.');
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to send call back notification.');
      console.error('[useHandleCallBack] Call back error:', err);
    }
  };

  return { handleCallBackFromDevice, handleCallBack };
}
