import React, { useState } from "react";
import CallHistoryRow from './callHistoryRow';
import ExpandedDetails from './expandedDetails';
import CallBackModal from './callBackModal';
import DeleteHistoryModal from './deleteHistory';
import Pagination from './pagination';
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

  const handleDeleteClick = (historyId: string) => {
    setHistoryToDelete(historyId);
    setShowDeleteModal(true);
  };

  const handleDeleteClose = () => {
    setShowDeleteModal(false);
    setHistoryToDelete(null);
  };

  const handleDeleteSuccess = () => {
    window.location.reload();
  };

  // Add soft delete handler
  // const handleDeleteHistory = async (historyId: string) => {
  //   if (!historyId) return;
  //   try {
  //     await axiosInstance.delete(`/rooms/history/${historyId}/soft-delete`);
  //     setHistoryToDelete(null);
  //     setShowDeleteModal(false);
  //     // Optionally, refresh or filter out the deleted item from callHistory
  //     // For now, reload the page or trigger parent to reload history
  //     window.location.reload();
  //   } catch (err) {
  //     alert('Failed to delete call history.');
  //     setShowDeleteModal(false);
  //     setHistoryToDelete(null);
  //   }
  // };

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
                  <CallHistoryRow
                    item={item}
                    index={index}
                    isExpanded={expandedItems.has(item.callId)}
                    onToggleExpanded={toggleExpanded}
                    onCallBack={handleCallBackFromHistory}
                    onDelete={handleDeleteClick}
                  />
                  
                  {expandedItems.has(item.callId) && (
                    <ExpandedDetails item={item} />
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        
        <Pagination
          hasMoreHistory={hasMoreHistory}
          hasPreviousHistory={hasPreviousHistory}
          currentPage={currentPage}
          historyLoading={historyLoading}
          callHistoryLength={callHistory.length}
          onLoadMore={onLoadMore}
          onLoadPrevious={onLoadPrevious}
        />
      </div>
        
      <CallBackModal
        callBackGuestInfo={callBackGuestInfo}
        onCallBack={handleCallBack}
        onClose={() => setCallBackGuestInfo(null)}
      />
      
      <DeleteHistoryModal
        showDeleteModal={showDeleteModal}
        historyToDelete={historyToDelete}
        onClose={handleDeleteClose}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}

