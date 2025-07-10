'use client'

import { CallStatus, CallLanguage } from "@/types"

interface ActiveCall {
  id: string
  callLanguage: CallLanguage
  status: CallStatus
  guestJoinedAt?: string
  guestWaiting?: string
  operatorJoined?: string
  finishedAt?: string
  callDuration?: string
  listingInfo?: {
    confirmation?: string
    company?: string
    hostName?: string
    hostEmail?: string
    buildingName?: string
  }
}

interface CallItemProps extends ActiveCall {
  onJoinCall: (id: string) => void
  onEndCall: (id: string) => void
}

// Single call item component
export function CallListItem({
  id,
  callLanguage,
  status,
  listingInfo,
  guestJoinedAt,
  guestWaiting,
  operatorJoined,
  finishedAt,
  callDuration,
  onJoinCall,
  onEndCall,
}: CallItemProps) {
  const getStatusColor = (status: CallStatus) => {
    switch (status) {
      case "No Answer":
      case "Cancelled by Guest":
        return "bg-red-500"
      case "Active":
      case "Connected":
        return "bg-green-500"
      case "Waiting":
        return "bg-yellow-500"
      case "Ended":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusTextColor = (status: CallStatus) => {
    switch (status) {
      case "No Answer":
      case "Cancelled by Guest":
        return "text-red-600"
      case "Active":
      case "Connected":
        return "text-green-600"
      case "Waiting":
        return "text-yellow-600"
      case "Ended":
        return "text-gray-600"
      default:
        return "text-gray-600"
    }
  }

  const isCallActive = status === "Active" || status === "Waiting" || status === "Connected"

  return (
    <div className="grid grid-cols-6 gap-4 items-start border-b px-4 py-3 bg-white hover:bg-gray-50">
      {/* ID */}
      <div className="font-medium">{id}</div>

      {/* Call Language */}
      <div>{callLanguage}</div>

      {/* Status */}
      <div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${getStatusColor(status)}`}></span>
          <span className={`text-sm font-medium ${getStatusTextColor(status)}`}>
            {status}
          </span>
        </div>
        {status === "No Answer" && <div className="text-xs text-gray-500 mt-1">Canceled by Guest</div>}
        {status === "Waiting" && <div className="text-xs text-blue-500 mt-1">Guest is waiting</div>}
        {status === "Active" && <div className="text-xs text-green-500 mt-1">Call in progress</div>}
      </div>

      {/* Listing Info */}
      <div className="text-sm space-y-1">
        <div><strong>Confirmation:</strong> {listingInfo?.confirmation || "-"}</div>
        <div><strong>Company:</strong> {listingInfo?.company || "-"}</div>
        <div><strong>Host name:</strong> {listingInfo?.hostName || "-"}</div>
        <div><strong>Host email:</strong> {listingInfo?.hostEmail || "-"}</div>
        <div><strong>Building name:</strong> {listingInfo?.buildingName || "-"}</div>
      </div>

      {/* Date & Time Info */}
      <div className="text-sm space-y-1">
        <div><strong>Guest joined at:</strong> <span className="text-red-600">{guestJoinedAt || "-"}</span></div>
        <div><strong>Guest waiting:</strong> <span className="text-red-600">{guestWaiting || "-"}</span></div>
        <div><strong>Operator joined:</strong> {operatorJoined || "-"}</div>
        <div><strong>Finished at:</strong> <span className="text-red-600">{finishedAt || "-"}</span></div>
        <div><strong>Call duration:</strong> <span className="text-red-600">{callDuration || "-"}</span></div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2">
        {isCallActive ? (
          <>
            <button
              onClick={() => onJoinCall(id)}
              className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 flex items-center justify-center gap-1"
            >
              <span className="w-4 h-4 bg-white text-green-600 rounded text-xs flex items-center justify-center">J</span>
              Join Call
            </button>
            <button
              onClick={() => onEndCall(id)}
              className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
            >
              End Call
            </button>
          </>
        ) : (
          <button
            className="text-sm bg-gray-400 text-white px-3 py-1 rounded cursor-not-allowed"
            disabled
          >
            Not Available
          </button>
        )}
      </div>
    </div>
  )
}

// List component that handles multiple calls
interface CallListProps {
  calls: ActiveCall[]
  onJoinCall: (id: string) => void
  onEndCall: (id: string) => void
}

export function CallList({ calls, onJoinCall, onEndCall }: CallListProps) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4">
        <div className="grid grid-cols-6 gap-4 font-medium">
          <div>ID</div>
          <div>Call Language</div>
          <div>Status</div>
          <div>Listing Info</div>
          <div>Date & Time (JP)</div>
          <div>Action</div>
        </div>
      </div>

      {/* List Items */}
      {calls.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {calls.map((call) => (
            <CallListItem
              key={call.id}
              {...call}
              onJoinCall={onJoinCall}
              onEndCall={onEndCall}
            />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-gray-500">No active calls at the moment</p>
        </div>
      )}
    </div>
  )
}

export default CallList
