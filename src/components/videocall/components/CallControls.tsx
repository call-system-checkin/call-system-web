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
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            {isMuted ? (
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 011.414 0 9.972 9.972 0 010 14.142 1 1 0 11-1.414-1.414 7.971 7.971 0 000-11.314 1 1 0 010-1.414z" clipRule="evenodd" />
            ) : (
              <path fillRule="evenodd" d="M7 4a3 3 0 116 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 715 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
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
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
            {isVideoOn ? (
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1A1 1 0 0014 8v.586l-2-2V6a2 2 0 00-2-2H8.414l-2-2H3.707z" />
            ) : (
              <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A2 2 0 0018 13V7a1 1 0 00-1.447-.894l-2 1A1 1 0 0014 8v.586l-2-2V6a2 2 0 00-2-2H8.414l-2-2H3.707z" clipRule="evenodd" />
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
