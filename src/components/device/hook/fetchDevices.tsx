import { useState } from "react";
import axiosInstance from '@/libs/axios';

export interface Device {
  _id: string;
  deviceId: string;
  guestId: string;
  deviceType: string;
  fcmToken: string;
  lastUpdated: string;
  __v: number;
}

interface FetchDevicesResponse {
  success: boolean;
  devices: Device[];
  [key: string]: any;
}

export function useFetchDevices(devicesPerPage: number) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreDevices, setHasMoreDevices] = useState(true);
  const [hasPreviousDevices, setHasPreviousDevices] = useState(false);
  const [error, setError] = useState('');

  const fetchDevices = async (page: number = 1) => {
    setLoading(true);
    setError('');
    try {
      const skip = (page - 1) * devicesPerPage;
      const response = await axiosInstance.get<FetchDevicesResponse>('/online-checkin/devices/all', {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        },
        params: { take: devicesPerPage, skip }
      });
      const data = response.data;
      if (data && data.success) {
        const fetchedDevices = data.devices || [];
        setDevices(fetchedDevices);
        setHasMoreDevices(fetchedDevices.length === devicesPerPage);
        setHasPreviousDevices(page > 1);
        setCurrentPage(page);
      } else {
        setError('Failed to fetch devices');
      }
    } catch (err) {
      setError('Error fetching devices. Please try again.');
      console.error('[useFetchDevices] Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    devices, loading, currentPage, hasMoreDevices, hasPreviousDevices, error, fetchDevices, setError
  };
}
