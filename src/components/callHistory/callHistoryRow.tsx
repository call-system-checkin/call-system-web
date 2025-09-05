import React from 'react';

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

interface CallHistoryRowProps {
  item: CallHistoryItem;
  index: number;
  isExpanded: boolean;
  onToggleExpanded: (callId: string) => void;
  onCallBack: (item: CallHistoryItem) => void;
  onDelete: (historyId: string) => void;
}

export default function CallHistoryRow({
  item,
  index,
  isExpanded,
  onToggleExpanded,
  onCallBack,
  onDelete,
}: CallHistoryRowProps) {
  return (
    <tr className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50 transition-colors duration-150`}>
      <td className="px-8 py-6">
        <button
          onClick={() => onToggleExpanded(item.callId)}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors group"
          title="Click to view details"
        >
          <svg 
            className={`w-6 h-6 transform transition-transform duration-200 ${isExpanded ? 'rotate-90 text-blue-600' : 'text-gray-400'} group-hover:text-blue-600`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-sm font-medium group-hover:text-blue-600">
            {isExpanded ? 'Hide' : 'Show'}
          </span>
        </button>
      </td>
      
      <td 
        className="px-8 py-6 cursor-pointer" 
        onClick={() => onToggleExpanded(item.callId)}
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
        onClick={() => onToggleExpanded(item.callId)}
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
        onClick={() => onToggleExpanded(item.callId)}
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
        onClick={() => onToggleExpanded(item.callId)}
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
              onClick={() => onCallBack(item)}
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
          <button
            onClick={() => onDelete(item._id)}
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
  );
}
