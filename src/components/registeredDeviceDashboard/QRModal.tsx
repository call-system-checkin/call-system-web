import React from 'react';

interface QRModalProps {
  device: {
    device_token: string;
    device_id: string;
    device_name: string;
    building_id: string;
    building_name: string;
    access_url: string;
    created_at: string;
  };
  onClose: () => void;
  onShowToast: (message: string) => void;
}

export default function QRModal({ device, onClose, onShowToast }: QRModalProps) {
  // Using QR Server API to generate QR code
  const generateQRCode = (url: string) => {
    const encodedUrl = encodeURIComponent(url);
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedUrl}`;
  };

  const qrCodeUrl = generateQRCode(device.access_url);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    onShowToast('Copied to clipboard!');
  };

  const downloadQR = async () => {
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `QR_${device.device_name}_${device.device_id}.png`;
      link.href = url;
      link.click();
      window.URL.revokeObjectURL(url);
      onShowToast('QR code downloaded!');
    } catch (error) {
      console.error('Failed to download QR code:', error);
      onShowToast('Failed to download QR code');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Device QR Code</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Device Information */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">{device.device_name}</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Device ID:</span> {device.device_id}</p>
              <p><span className="font-medium">Building:</span> {device.building_name} ({device.building_id})</p>
              <p><span className="font-medium">Token:</span> {device.device_token}</p>
            </div>
          </div>

          {/* QR Code */}
          <div className="text-center mb-6">
            <div className="inline-block p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
              <img 
                src={qrCodeUrl} 
                alt="QR Code" 
                className="w-48 h-48 mx-auto"
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">Scan this QR code to access the device</p>
          </div>

          {/* Access URL */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Access URL
            </label>
            <div className="flex">
              <input
                type="text"
                value={device.access_url}
                readOnly
                className="flex-1 border border-gray-300 px-3 py-2 rounded-l-md bg-gray-50 text-sm"
              />
              <button
                onClick={() => copyToClipboard(device.access_url)}
                className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 transition-colors"
              >
                Copy
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={downloadQR}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download QR
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}