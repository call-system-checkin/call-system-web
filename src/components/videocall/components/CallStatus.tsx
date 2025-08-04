import React from 'react';

interface CallStatusProps {
    error: string | null;
    connectionStatus: string;
    callId: string;
    roomName?: string;
    participantCount: number;
    onRetryConnection: () => void;
}

export default function CallStatus({
    error,
    connectionStatus,
    callId,
    roomName,
    participantCount,
    onRetryConnection
}: CallStatusProps) {
    if (error) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <div className="flex items-center justify-between">
                    <div>
                        <strong>Connection Error:</strong> {error}
                    </div>
                    <button
                        onClick={onRetryConnection}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl bg-blue-100 border border-blue-400 text-blue-700 px-4 py-2 rounded mb-4">
            <p><strong>Status:</strong> {connectionStatus}</p>
            {callId && <p><strong>Call ID:</strong> {callId}</p>}
            {roomName && <p><strong>Room:</strong> {roomName}</p>}
            <p><strong>Participants:</strong> {participantCount}</p>
        </div>
    );
}
   