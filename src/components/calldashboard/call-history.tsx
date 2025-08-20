import React, { useState } from "react";
import axiosInstance from '@/libs/axios'; // Add this import

interface GuestInfo {
  guestId: string;
  fcmToken: string;
  deviceType?: string;
}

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

interface CallBackGuestInfo {
  callId: string; // Add callId as required field
  guestId: string;
  fcmToken: string;
  deviceType?: string;
}

interface CallHistoryProps {
  callHistory: CallHistoryItem[];
  guestInfo: GuestInfo | null;
  callBackGuestInfo: CallBackGuestInfo | null;
  handleCallBackFromHistory: (item: CallHistoryItem) => void;
  handleCallBack: () => void;
  setCallBackGuestInfo: (info: CallBackGuestInfo | null) => void;
  historyLoading: boolean;
  hasMoreHistory: boolean;
  hasPreviousHistory: boolean; // Add this
  currentPage: number; // Add this
  onLoadMore: () => void;
  onLoadPrevious: () => void; // Add this
}

export default function CallHistory({
  callHistory,
  guestInfo,
  callBackGuestInfo,
  handleCallBackFromHistory,
  handleCallBack,
  setCallBackGuestInfo,
  historyLoading,
  hasMoreHistory,
  hasPreviousHistory,
  currentPage,
  onLoadMore,
  onLoadPrevious,
}: CallHistoryProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string>('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [historyToDelete, setHistoryToDelete] = useState<string | null>(null);

  const toggleExpanded = (callId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(callId)) {
        newSet.delete(callId);
      } else {
        newSet.add(callId);
      }
      return newSet;
    });
  };

  const copyToClipboard = async (text: string, idType: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(`${idType}-${text}`);
      setTimeout(() => setCopiedId(''), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Add soft delete handler
  const handleDeleteHistory = async (historyId: string) => {
    if (!historyId) return;
    try {
      await axiosInstance.delete(`/rooms/history/${historyId}/soft-delete`);
      setHistoryToDelete(null);
      setShowDeleteModal(false);
      // Optionally, refresh or filter out the deleted item from callHistory
      // For now, reload the page or trigger parent to reload history
      window.location.reload();
    } catch (err) {
      alert('Failed to delete call history.');
      setShowDeleteModal(false);
      setHistoryToDelete(null);
    }
  };

  // Only show "No call history found." if callHistory is an array and truly empty
  if (!Array.isArray(callHistory) || callHistory.length === 0) {
    return (
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Call History</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <p className="text-lg font-medium text-gray-600">No call history found</p>
          <p className="text-sm text-gray-400 mt-2">Call history will appear here once you start making calls</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Details
                </th>
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Device
                </th>
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Started
                </th>
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Ended
                </th>
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-8 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {callHistory.map((item, index) => (
                <React.Fragment key={`history-item-${item.callId || item._id || index}`}>
                  <tr className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition-colors duration-150`}>
                    <td className="px-8 py-6">
                      <button
                        onClick={() => toggleExpanded(item.callId)}
                        className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors group"
                        title="Click to view details"
                      >
                        <svg 
                          className={`w-6 h-6 transform transition-transform duration-200 ${expandedItems.has(item.callId) ? 'rotate-90 text-blue-600' : 'text-gray-400'} group-hover:text-blue-600`}
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="text-sm font-medium group-hover:text-blue-600">
                          {expandedItems.has(item.callId) ? 'Hide' : 'Show'}
                        </span>
                      </button>
                    </td>
                    
                    <td 
                      className="px-8 py-6 cursor-pointer" 
                      onClick={() => toggleExpanded(item.callId)}
                      title="Click to view details"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <div className="text-base font-semibold text-gray-900">
                            {item.guestDeviceType || 'Unknown Device'}
                          </div>
                          <div className="text-sm text-gray-500 font-mono">
                            ID: {item.guestId ? (item.guestId.length > 12 ? item.guestId.substring(0, 12) + '...' : item.guestId) : 'Unknown'}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td 
                      className="px-8 py-6 cursor-pointer" 
                      onClick={() => toggleExpanded(item.callId)}
                      title="Click to view details"
                    >
                      <div className="text-base font-medium text-gray-900">
                        {item.startedAt ? new Date(item.startedAt).toLocaleDateString() : '-'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {item.startedAt ? new Date(item.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </div>
                    </td>
                    
                    <td 
                      className="px-8 py-6 cursor-pointer" 
                      onClick={() => toggleExpanded(item.callId)}
                      title="Click to view details"
                    >
                      <div className="text-base font-medium text-gray-900">
                        {item.endedAt && item.endedAt !== 'null' && item.endedAt !== 'undefined'
                          ? new Date(item.endedAt).toLocaleDateString()
                          : '-'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {item.endedAt && item.endedAt !== 'null' && item.endedAt !== 'undefined'
                          ? new Date(item.endedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : ''}
                      </div>
                    </td>
                    
                    <td 
                      className="px-8 py-6 cursor-pointer" 
                      onClick={() => toggleExpanded(item.callId)}
                      title="Click to view details"
                    >
                      <span className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full ${
                        item.status === 'Connected' ? 'bg-green-100 text-green-800 border border-green-200' :
                        item.status === 'Ended' ? 'bg-gray-100 text-gray-800 border border-gray-200' :
                        'bg-yellow-100 text-yellow-800 border border-yellow-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        {item.guestFcmToken ? (
                          <button
                            className="inline-flex items-center px-5 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md"
                            onClick={() => handleCallBackFromHistory(item)}
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            Call Back
                          </button>
                        ) : (
                          <span className="inline-flex items-center px-4 py-2 text-sm text-gray-400 bg-gray-100 rounded-lg border border-gray-200">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            No FCM
                          </span>
                        )}
                        {/* Delete Button */}
                        <button
                          onClick={() => {
                            setHistoryToDelete(item._id);
                            setShowDeleteModal(true);
                          }}
                          className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-lg text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {expandedItems.has(item.callId) && (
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
                                        <>
                                          <div className="text-2xl font-bold text-purple-600 items-center">
                                            {minutes}m {seconds}s
                                          </div>
                                          {/* <div className="text-sm text-gray-600">
                                            {totalSeconds} seconds total
                                          </div> */}
                                        </>
                                      );
                                    } else {
                                      return (
                                        <>
                                          <div className="text-2xl font-bold text-purple-600">
                                            {seconds}s
                                          </div>
                                          {/* <div className="text-sm text-gray-600">
                                            {seconds} seconds
                                          </div> */}
                                        </>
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
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Load More Section */}
        {(hasMoreHistory || hasPreviousHistory || historyLoading) && (
          <div className="border-t border-gray-200 bg-gray-50 px-8 py-6">
            <div className="flex items-center justify-between">
              {/* Previous Button */}
              <button
                onClick={onLoadPrevious}
                disabled={historyLoading || !hasPreviousHistory}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Previous Page
              </button>

              {/* Page Info */}
              <div className="text-center">
                {historyLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                    <span className="text-sm text-gray-600">Loading...</span>
                  </div>
                ) : (
                  <div className="text-sm text-gray-600">
                    <div className="font-medium">Page {currentPage}</div>
                    <div className="text-xs">
                      Showing {callHistory.length} calls
                    </div>
                  </div>
                )}
              </div>

              {/* Next Button */}
              <button
                onClick={onLoadMore}
                disabled={historyLoading || !hasMoreHistory}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Page
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Status Info */}
            {!historyLoading && (
              <div className="mt-3 text-center">
                <div className="text-xs text-gray-500">
                  {hasPreviousHistory && <span>← Previous available</span>}
                  {hasPreviousHistory && hasMoreHistory && <span className="mx-2">•</span>}
                  {hasMoreHistory && <span>Next available →</span>}
                  {!hasPreviousHistory && !hasMoreHistory && (
                    <span>All calls loaded</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
        
      {/* Call Back Modal - Centered Popup with Blurred Background */}
      {callBackGuestInfo && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all duration-300 ease-out border border-gray-200">
            <div className="text-center">
              {/* Icon */}
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              
              {/* Title */}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Call Back Device</h3>
              <p className="text-gray-600 mb-6">Ready to call back this device?</p>
              
              {/* Device Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Device ID:</span>
                    <span className="text-sm font-mono text-gray-900 bg-white px-2 py-1 rounded border">
                      {callBackGuestInfo.guestId.length > 20 ? 
                        `${callBackGuestInfo.guestId.substring(0, 20)}...` : 
                        callBackGuestInfo.guestId
                      }
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Device Type:</span>
                    <span className="text-sm text-gray-900 font-medium">
                      {callBackGuestInfo.deviceType || 'Unknown'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Status:</span>
                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                      Ready
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => setCallBackGuestInfo(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                
                <button
                  onClick={handleCallBack}
                  className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Call Now
                </button>
              </div>
              
              {/* Small note */}
              <p className="text-xs text-gray-500 mt-4">
                This will send a notification to the device and start a video call
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-opacity-40 z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm w-full">
            <h2 className="text-lg font-semibold mb-4 text-center">Confirm Deletion</h2>
            <p className="mb-6 text-center">Are you sure you want to delete this call history?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setHistoryToDelete(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (historyToDelete) {
                    await handleDeleteHistory(historyToDelete);
                  }
                }}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

