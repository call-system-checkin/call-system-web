import React from "react";

interface GuestInfo {
  guestId: string;
  fcmToken: string;
  deviceType?: string;
}

interface CallHistoryItem {
  callId: string;
  guestId: string;
  operatorId: string;
  startedAt: string;
  endedAt?: string;
  status: string;
  guestDeviceType?: string;
  guestFcmToken?: string;
}

interface CallHistoryProps {
  callHistory: CallHistoryItem[];
  guestInfo: GuestInfo | null;
  callBackGuestInfo: { guestId: string; fcmToken: string; deviceType?: string } | null;
  handleCallBackFromHistory: (item: CallHistoryItem) => void;
  handleCallBack: () => void;
}

export default function CallHistory({
  callHistory,
  guestInfo,
  callBackGuestInfo,
  handleCallBackFromHistory,
  handleCallBack,
}: CallHistoryProps) {
  // Only show "No call history found." if callHistory is an array and truly empty
  if (!Array.isArray(callHistory) || callHistory.length === 0) {
    return (
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Call History</h2>
        <div className="text-gray-500">No call history found.</div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-2">Call History</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr>
              <th className="px-4 py-2 border-b">Call ID</th>
              <th className="px-4 py-2 border-b">Device ID</th>
              <th className="px-4 py-2 border-b">Operator ID</th>
              <th className="px-4 py-2 border-b">Device</th>
              <th className="px-4 py-2 border-b">Started</th>
              <th className="px-4 py-2 border-b">Ended</th>
              <th className="px-4 py-2 border-b">Status</th>
              <th className="px-4 py-2 border-b">Call Back</th>
            </tr>
          </thead>
          <tbody>
            {callHistory.map((item) => (
              <tr key={item.callId}>
                <td className="px-4 py-2 border-b">{item.callId}</td>
                <td className="px-4 py-2 border-b">{item.guestId}</td>
                <td className="px-4 py-2 border-b">{item.operatorId}</td>
                <td className="px-4 py-2 border-b">{item.guestDeviceType || '-'}</td>
                <td className="px-4 py-2 border-b">{item.startedAt ? new Date(item.startedAt).toLocaleString() : '-'}</td>
                <td className="px-4 py-2 border-b">
                  {item.endedAt && item.endedAt !== 'null' && item.endedAt !== 'undefined'
                    ? new Date(item.endedAt).toLocaleString()
                    : '-'}
                </td>
                <td className="px-4 py-2 border-b">{item.status}</td>
                <td className="px-4 py-2 border-b">
                  {item.guestFcmToken ? (
                    <button
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                      onClick={() => handleCallBackFromHistory(item)}
                    >
                      Call Back
                    </button>
                  ) : (
                    <span className="text-gray-400 text-xs">No FCM</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {callBackGuestInfo && (
          <div className="mt-4 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
            <div className="mb-2 font-bold text-blue-900">Call Back Device Info</div>
            <div><strong>Device ID:</strong> {callBackGuestInfo.guestId}</div>
            <div><strong>Device Type:</strong> {callBackGuestInfo.deviceType || 'Unknown'}</div>
            <div>
              <strong>FCM Token:</strong> <span className="break-all">{callBackGuestInfo.fcmToken?.slice(0, 16)}...{callBackGuestInfo.fcmToken?.slice(-8)}</span>
            </div>
            <button
              className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              onClick={handleCallBack}
            >
              Call Back Device Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

