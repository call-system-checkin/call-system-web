import React from 'react';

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

interface DeviceListProps {
  devices: Device[];
  loading: boolean;
  onRefresh: () => void;
  onShowToast: (message: string) => void;
  currentPage: number;
  totalPages: number;
  totalDevices: number;
  onPageChange: (page: number) => void;
}

export default function DeviceList({ 
  devices, 
  loading, 
  onRefresh, 
  onShowToast, 
  currentPage, 
  totalPages, 
  totalDevices, 
  onPageChange 
}: DeviceListProps) {
  // Ensure devices is always an array
  const safeDevices = Array.isArray(devices) ? devices : [];

  const generateQRCode = (url: string) => {
    const encodedUrl = encodeURIComponent(url);
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodedUrl}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    onShowToast('Copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="flex items-center justify-center">
          <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="ml-3 text-gray-600">Loading devices...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Registered Devices</h2>
            <p className="text-sm text-gray-600 mt-1">
              Showing {safeDevices.length} of {totalDevices} devices (Page {currentPage} of {totalPages})
            </p>
          </div>
          <button
            onClick={onRefresh}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

            {safeDevices.length === 0 ? (
        <div className="p-8 text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No devices registered</h3>
          <p className="text-gray-500">Register your first device to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {safeDevices.map((device) => {
            const accessUrl = `https://video-online-check-in.sandbox.airxpress.jp?device=${device.device_token}`;
            const qrCodeUrl = generateQRCode(accessUrl);
            
            return (
              <div key={device.device_token} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                {/* Device Name & Building */}
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {device.device_name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {device.building_name}
                  </p>
                </div>
                
                {/* QR Code */}
                <div className="text-center mb-4">
                  <img 
                    src={qrCodeUrl} 
                    alt={`QR Code for ${device.device_name}`}
                    className="w-32 h-32 mx-auto border border-gray-200 rounded-lg"
                  />
                </div>
                
                {/* Access URL with Copy Button */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Access URL
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={accessUrl}
                      readOnly
                      className="flex-1 border border-gray-300 px-3 py-2 rounded-l-md bg-gray-50 text-xs"
                    />
                    <button
                      onClick={() => copyToClipboard(accessUrl)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 transition-colors text-sm"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {/* Page numbers */}
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={`px-3 py-2 text-sm border rounded-md ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}