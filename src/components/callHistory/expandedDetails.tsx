import React, { useState } from 'react';

interface CallHistoryItem {
  _id: string;
  callId: string;
  guestId: string;
  operatorId: string;
  startedAt: string;
  endedAt?: string;
  status: string;
  guestDeviceType?: string;
  guestFcmToken?: string;
}

interface ExpandedDetailsProps {
  item: CallHistoryItem;
}

export default function ExpandedDetails({ item }: ExpandedDetailsProps) {
  const [copiedId, setCopiedId] = useState<string>('');

  const copyToClipboard = async (text: string, idType: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${idType}-${text}`);
      setTimeout(() => setCopiedId(''), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <tr>
      <td colSpan={6} className="px-8 py-6 bg-gradient-to-r from-gray-50 to-blue-50 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Call Details
            </h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Call ID:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded max-w-[200px] truncate" title={item.callId}>
                    {item.callId.length > 25 ? `${item.callId.substring(0, 25)}...` : item.callId}
                  </span>
                  <button
                    onClick={() => copyToClipboard(item.callId, 'callId')}
                    className="p-1 rounded hover:bg-gray-200 transition-colors"
                    title="Copy full Call ID"
                  >
                    {copiedId === `callId-${item.callId}` ? (
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Device ID:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded max-w-[200px] truncate" title={item.guestId}>
                    {item.guestId.length > 25 ? `${item.guestId.substring(0, 25)}...` : item.guestId}
                  </span>
                  <button
                    onClick={() => copyToClipboard(item.guestId, 'deviceId')}
                    className="p-1 rounded hover:bg-gray-200 transition-colors"
                    title="Copy full Device ID"
                  >
                    {copiedId === `deviceId-${item.guestId}` ? (
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Operator ID:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded max-w-[200px] truncate" title={item.operatorId}>
                    {item.operatorId.length > 25 ? `${item.operatorId.substring(0, 25)}...` : item.operatorId}
                  </span>
                  <button
                    onClick={() => copyToClipboard(item.operatorId, 'operatorId')}
                    className="p-1 rounded hover:bg-gray-200 transition-colors"
                    title="Copy full Operator ID"
                  >
                    {copiedId === `operatorId-${item.operatorId}` ? (
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Device Info
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600">Device Type:</span>
                <span className="text-sm text-gray-900 font-medium">{item.guestDeviceType || 'Unknown'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-600">FCM Available:</span>
                <span className={`text-sm font-medium ${item.guestFcmToken ? 'text-green-600' : 'text-red-600'}`}>
                  {item.guestFcmToken ? '✓ Available' : '✗ Not available'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Duration
            </h4>
            <div className="space-y-3">
              {item.startedAt && item.endedAt && item.endedAt !== 'null' && item.endedAt !== 'undefined' ? (
                <div className="text-center">
                  {(() => {
                    const startTime = new Date(item.startedAt).getTime();
                    const endTime = new Date(item.endedAt).getTime();
                    const durationMs = endTime - startTime;
                    const totalSeconds = Math.floor(durationMs / 1000);
                    const minutes = Math.floor(totalSeconds / 60);
                    const seconds = totalSeconds % 60;
                    
                    if (minutes > 0) {
                      return (
                        <div className="text-2xl font-bold text-purple-600 items-center">
                          {minutes}m {seconds}s
                        </div>
                      );
                    } else {
                      return (
                        <div className="text-2xl font-bold text-purple-600">
                          {seconds}s
                        </div>
                      );
                    }
                  })()}
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-xl font-medium text-gray-400">-</div>
                  <div className="text-sm text-gray-500">No duration data</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}
