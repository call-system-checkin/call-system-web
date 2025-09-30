import React, { useState, useEffect } from 'react';
import DeviceList from './DeviceList';
import axiosInstance from '@/libs/axios';

interface Device {
  device_token: string;
  device_id: string;
  device_name: string;
  building_id: string;
  building_name: string;
  is_active: boolean;
  created_at: string;
  last_accessed?: string;
  access_count: number;
}

interface NewDevice {
  device_name: string;
  device_id: string;
  building_id: string;
  building_name: string;
}

export default function RegisteredDeviceDashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalDevices, setTotalDevices] = useState(0);
  const [toast, setToast] = useState<{
    message: string;
    show: boolean;
  }>({ message: "", show: false });
  
  const devicesPerPage = 6;
  const totalPages = Math.ceil(totalDevices / devicesPerPage);
  
  const [newDevice, setNewDevice] = useState<NewDevice>({
    device_name: '',
    device_id: '',
    building_id: '',
    building_name: ''
  });

  const showToast = (message: string) => {
    setToast({ message, show: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 2000);
  };

  useEffect(() => {
    fetchDevices(1); // Load first page on mount
  }, []);

  const fetchDevices = async (page: number = currentPage) => {
    setLoading(true);
    try {
      const skip = (page - 1) * devicesPerPage;
      const response = await axiosInstance.get(`/online-checkin/access/devices?take=${devicesPerPage}&skip=${skip}`, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key'
        }
      });
      
      console.log('API Response:', response.data);
      console.log('Requested take:', devicesPerPage, 'skip:', skip);
      
      const data = response.data as { 
        success: boolean; 
        data: Device[]; 
        total?: number;
        pagination?: { take: number; skip: number; count: number; total?: number };
      };
      
      if (data.success && Array.isArray(data.data)) {
        setDevices(data.data);
        setCurrentPage(page);
        // Try to get total from different possible response structures
        const total = data.total || data.pagination?.total || data.data.length;
        setTotalDevices(total);
        
        console.log('Received devices:', data.data.length, 'Total devices:', total);
      } else {
        console.warn('Invalid response structure:', data);
        setDevices([]);
        setTotalDevices(0);
      }
    } catch (error) {
      console.error('Failed to fetch devices:', error);
      setDevices([]);
      setTotalDevices(0);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);

    try {
      const response = await axiosInstance.post('/online-checkin/register-device', newDevice, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key'
        }
      });

      const data = response.data as { success: boolean; message: string };

      if (data.success) {
        showToast('Device registered successfully!');
        fetchDevices(1); // Go back to first page to see new device
        setCurrentPage(1);
        setShowRegisterForm(false);
        setNewDevice({
          device_name: '',
          device_id: '',
          building_id: '',
          building_name: ''
        });
      }
    } catch (error) {
      console.error('Failed to register device:', error);
      showToast('Failed to register device');
    } finally {
      setIsRegistering(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && !loading) {
      fetchDevices(newPage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Device Management</h1>
              <p className="text-gray-600 mt-2">Register and manage access devices</p>
            </div>
            <button
              onClick={() => setShowRegisterForm(!showRegisterForm)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Register New Device
            </button>
          </div>
        </div>

        {/* Registration Form */}
        {showRegisterForm && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Register New Device</h2>
            <form onSubmit={handleRegisterDevice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Name
                </label>
                <input
                  type="text"
                  required
                  value={newDevice.device_name}
                  onChange={(e) => setNewDevice({...newDevice, device_name: e.target.value})}
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Tablet 1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device ID
                </label>
                <input
                  type="text"
                  required
                  value={newDevice.device_id}
                  onChange={(e) => setNewDevice({...newDevice, device_id: e.target.value})}
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., tablet1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Building ID
                </label>
                <input
                  type="text"
                  required
                  value={newDevice.building_id}
                  onChange={(e) => setNewDevice({...newDevice, building_id: e.target.value})}
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., 101"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Building Name
                </label>
                <input
                  type="text"
                  required
                  value={newDevice.building_name}
                  onChange={(e) => setNewDevice({...newDevice, building_name: e.target.value})}
                  className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Main Building"
                />
              </div>
              
              <div className="md:col-span-2 flex gap-4">
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 flex items-center gap-2"
                >
                  {isRegistering ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Registering...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Register Device
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowRegisterForm(false)}
                  className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Device List */}
        <DeviceList 
          devices={devices} 
          loading={loading} 
          onRefresh={() => fetchDevices(currentPage)}
          onShowToast={showToast}
          currentPage={currentPage}
          totalPages={totalPages}
          totalDevices={totalDevices}
          onPageChange={handlePageChange}
        />

        {/* Toast Notification */}
        {toast.show && (
          <div className="fixed top-4 right-4 z-50 max-w-sm w-full mx-4">
            <div className="bg-green-50 border border-green-200 rounded-lg shadow-lg p-4">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium text-green-800">
                  {toast.message}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}