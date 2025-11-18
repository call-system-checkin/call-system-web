'use client'

import React, { useRef, useState, useEffect } from 'react'

interface CameraCaptureProps {
  onCapture: (imageBase64: string) => void
  onCancel: () => void
  title: string
  instruction: string
  className?: string
}

const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  onCancel,
  title,
  instruction,
  className = ''
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isCameraReady, setIsCameraReady] = useState(false)
  const [error, setError] = useState<string>('')

  // Start camera when component mounts
  useEffect(() => {
    startCamera()
    
    // Cleanup: stop camera when component unmounts
    return () => {
      stopCamera()
    }
  }, [])

  const startCamera = async () => {
    try {
      console.log('Requesting camera access...')
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user', // Front camera
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      
      console.log('Camera access granted')
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        
        // Wait for video to load
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded')
          videoRef.current?.play().then(() => {
            console.log('Video is playing')
            setIsCameraReady(true)
          }).catch(err => {
            console.error('Error playing video:', err)
            setError('Failed to start video')
          })
        }
      }
    } catch (err: any) {
      console.error('Camera access error:', err)
      setError('Cannot access camera. Please allow camera permissions.')
    }
  }

  const stopCamera = () => {
    const video = videoRef.current
    if (video?.srcObject) {
      const tracks = (video.srcObject as MediaStream).getTracks()
      tracks.forEach(track => {
        track.stop()
        console.log('Camera track stopped')
      })
      video.srcObject = null
    }
    setIsCameraReady(false)
  }

  const handleCapture = () => {
    const video = videoRef.current
    if (!video) {
      console.error('Video element not found')
      return
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.error('Video dimensions are invalid')
      setError('Camera not ready. Please wait a moment and try again.')
      return
    }

    console.log('Capturing photo...', video.videoWidth, 'x', video.videoHeight)

    // Create canvas and capture frame
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.error('Cannot get canvas context')
      return
    }

    // Draw current video frame to canvas
    ctx.drawImage(video, 0, 0)
    
    // Convert to base64 JPEG
    const base64 = canvas.toDataURL('image/jpeg', 0.8)
    
    console.log('Photo captured successfully, stopping camera...')
    
    // IMPORTANT: Stop camera BEFORE calling onCapture
    stopCamera()
    
    // Small delay to ensure camera stops before state update
    setTimeout(() => {
      onCapture(base64)
    }, 100)
  }

  const handleCancel = () => {
    stopCamera()
    onCancel()
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-600">{instruction}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Video Preview */}
        <div className="relative bg-black rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ maxHeight: '500px' }}
          />
          
          {!isCameraReady && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75">
              <div className="text-center text-white">
                <svg className="animate-spin h-8 w-8 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-sm">Starting camera...</p>
              </div>
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleCapture}
            disabled={!isCameraReady}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            📸 Take Photo
          </button>
          
          <button
            onClick={handleCancel}
            className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 font-medium"
          >
            Cancel
          </button>
        </div>

        {isCameraReady && (
          <p className="text-center text-sm text-green-600">
            ✓ Camera is ready - Position your document and click "Take Photo"
          </p>
        )}
      </div>
    </div>
  )
}

export default CameraCapture