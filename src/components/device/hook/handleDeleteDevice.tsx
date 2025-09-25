import axiosInstance from '@/libs/axios';

export function useHandleDeleteDevice(fetchDevices: (page: number) => Promise<void>, currentPage: number, setLoading: (v: boolean) => void, setError: (v: string) => void) {
  const handleDeleteDevice = async (deviceId: string) => {
    if (!deviceId) return;
    try {
      setLoading(true);
      setError('');
      interface DeleteDeviceResponse {
        success: boolean;
        [key: string]: any;
      }
      const response = await axiosInstance.delete<DeleteDeviceResponse>(`/online-checkin/${deviceId}`, {
        headers: {
          'X-API-KEY': process.env.NEXT_PUBLIC_DEVICE_API_KEY || 'your_default_device_api_key',
        }
      });
      if (response.data && response.data.success) {
        await fetchDevices(currentPage);
        setError('');
      } else {
        setError('Failed to delete device.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Error deleting device. Please try again.');
      console.error('[useHandleDeleteDevice] Error:', err);
    } finally {
      setLoading(false);
    }
  };
  return { handleDeleteDevice };
}
