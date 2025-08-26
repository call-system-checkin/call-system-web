import React, { useState } from 'react';

interface CallControlsProps {
  isMuted: boolean;
  isVideoOn: boolean;
  isConnected: boolean;
  error: string | null;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onEndCall: () => void;
}

export default function CallControls({
  isMuted,
  isVideoOn,
  isConnected,
  error,
  onToggleMute,
  onToggleVideo,
  onEndCall
}: CallControlsProps) {
  const [isEnding, setIsEnding] = useState(false);
  const [isTogglingVideo, setIsTogglingVideo] = useState(false);
  const [isTogglingAudio, setIsTogglingAudio] = useState(false);

  const handleEndCall = () => {
    if (isEnding) return;
    setIsEnding(true);
    onEndCall();
  };

  const handleToggleVideo = async () => {
    if (isTogglingVideo) return;
    setIsTogglingVideo(true);
    try {
      await onToggleVideo();
    } finally {
      setIsTogglingVideo(false);
    }
  };

  const handleToggleMute = async () => {
    if (isTogglingAudio) return;
    setIsTogglingAudio(true);
    try {
      await onToggleMute();
    } finally {
      setIsTogglingAudio(false);
    }
  };

  return (
    <div className="flex justify-center space-x-4 p-4 bg-gray-800">
      <button
        onClick={handleToggleMute}
        disabled={!isConnected || !!error || isTogglingAudio}
        className={`p-3 rounded-full transition-colors ${
          isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
        } disabled:opacity-50`}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {isTogglingAudio ? (
          <div className="w-6 h-6 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
        ) : (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMuted ? (
              <>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 10v2a7 7 0 01-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" strokeWidth={2} />
                <line x1="8" y1="23" x2="16" y2="23" strokeWidth={2} />
                {/* Slash for muted */}
                <line x1="6" y1="6" x2="18" y2="18" stroke="red" strokeWidth={2} />
              </>
            ) : (
              <>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1a3 3 0 013 3v8a3 3 0 01-6 0V4a3 3 0 013-3z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 10v2a7 7 0 01-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" strokeWidth={2} />
                <line x1="8" y1="23" x2="16" y2="23" strokeWidth={2} />
              </>
            )}
          </svg>
        )}
      </button>

      <button
        onClick={handleToggleVideo}
        disabled={!isConnected || !!error || isTogglingVideo}
        className={`p-3 rounded-full transition-colors ${
          !isVideoOn ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
        } disabled:opacity-50`}
        title={isVideoOn ? 'Turn off camera' : 'Turn on camera'}
      >
        {isTogglingVideo ? (
          <div className="w-6 h-6 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
        ) : (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 7a2 2 0 00-2 2v6a2 2 0 002 2h8a2 2 0 002-2V9a2 2 0 00-2-2H5z" />
            {!isVideoOn && (
              // Slash for camera off
              <line x1="6" y1="6" x2="18" y2="18" stroke="red" strokeWidth={2} />
            )}
          </svg>
        )}
      </button>

      <button
        onClick={handleEndCall}
        disabled={isEnding}
        className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-50"
        title="End call"
      >
        {isEnding ? (
          <div className="w-6 h-6 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
        ) : (
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 6.707 6.293a1 1 0 00-1.414 1.414L8.586 11l-3.293 3.293a1 1 0 001.414 1.414L10 12.414l3.293 3.293a1 1 0 001.414-1.414L11.414 11l3.293-3.293z" clipRule="evenodd" />
          </svg>
        )}
      </button>
    </div>
  );
}

