'use client'

import React from 'react'

interface PhotoPreviewProps {
  imageBase64: string
  title: string
  onRetake: () => void
  onContinue?: () => void
  className?: string
}

const PhotoPreview: React.FC<PhotoPreviewProps> = ({
  imageBase64,
  title,
  onRetake,
  onContinue,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 text-center">{title}</h3>
        
        {/* Photo Display */}
        <div className="flex justify-center">
          <img 
            src={imageBase64} 
            alt={title}
            className="max-w-md w-full rounded-lg border-2 border-gray-300 shadow-sm"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onRetake}
            className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 font-medium"
          >
            🔄 Retake Photo
          </button>
          
          {onContinue && (
            <button
              onClick={onContinue}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium"
            >
              ✓ Continue
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default PhotoPreview