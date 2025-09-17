import React from 'react';
import axiosInstance from '@/libs/axios';

interface DeleteHistoryModalProps {
  showDeleteModal: boolean;
  historyToDelete: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteHistoryModal({
  showDeleteModal,
  historyToDelete,
  onClose,
  onSuccess,
}: DeleteHistoryModalProps) {
  const handleDeleteHistory = async (historyId: string) => {
    if (!historyId) return;
    try {
      await axiosInstance.delete(`/online-checkin/history/${historyId}/soft-delete`);
      onSuccess();
      onClose();
    } catch (err) {
      alert('Failed to delete call history.');
      onClose();
    }
  };

  if (!showDeleteModal) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-opacity-40 z-50">
      <div className="bg-white rounded-lg p-6 shadow-lg max-w-sm w-full">
        <h2 className="text-lg font-semibold mb-4 text-center">Confirm Deletion</h2>
        <p className="mb-6 text-center">Are you sure you want to delete this call history?</p>
        <div className="flex justify-center space-x-4">
          <button
            onClick={onClose}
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
  );
}
