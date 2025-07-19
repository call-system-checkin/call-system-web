import React from 'react';

interface CallStatusProps {
    error: string;
    connectionStatus: string;
    callId?: string;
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
    return (
        <>
            {/* Error Display */}
            {error && (
                <div className="w-full max-w-4xl bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-bold">Connection Error</h3>
                            <p>{error}</p>
                        </div>
                        <button
                            onClick={onRetryConnection}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {/* Status Display */}
            <div className="w-full max-w-4xl bg-blue-100 border border-blue-400 text-blue-700 px-4 py-2 rounded mb-4">
                <p><strong>Status:</strong> {connectionStatus}</p>
                {callId && <p><strong>Call ID:</strong> {callId}</p>}
                {roomName && <p><strong>Room:</strong> {roomName}</p>}
                <p><strong>Participants:</strong> {participantCount}</p>
            </div>
        </>
    );
}
