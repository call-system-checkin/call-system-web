'use client'

import React, { useRef, useState, useEffect } from 'react'
import { digitalSignatureService, DigitalSignatureData } from '@/services/digital-signature.service'

interface DigitalSignaturePadProps {
  guestId: string
  confirmationCode: string
  onSignatureComplete: (success: boolean, message: string) => void
  agreementText?: string
  className?: string
}

const DigitalSignaturePad: React.FC<DigitalSignaturePadProps> = ({
  guestId,
  confirmationCode,
  onSignatureComplete,
  agreementText,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasSignature, setHasSignature] = useState(false)
  const [agreementAccepted, setAgreementAccepted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null)

  const defaultAgreement = `I acknowledge that I have read and agree to the terms and conditions of this reservation. I confirm that all information provided is accurate and complete. I understand the check-in requirements and agree to comply with all property policies.`

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * window.devicePixelRatio
    canvas.height = rect.height * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Set drawing styles
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  const getEventPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    }
  }

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    setIsDrawing(true)
    const pos = getEventPos(e)
    setLastPoint(pos)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !lastPoint) return
    e.preventDefault()

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const currentPos = getEventPos(e)

    ctx.beginPath()
    ctx.moveTo(lastPoint.x, lastPoint.y)
    ctx.lineTo(currentPos.x, currentPos.y)
    ctx.stroke()

    setLastPoint(currentPos)
    setHasSignature(true)
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    setLastPoint(null)
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setHasSignature(false)
  }

  const submitSignature = async () => {
    if (!hasSignature) {
      onSignatureComplete(false, 'Please provide your signature')
      return
    }

    if (!agreementAccepted) {
      onSignatureComplete(false, 'Please accept the terms and conditions')
      return
    }

    const canvas = canvasRef.current
    if (!canvas) {
      onSignatureComplete(false, 'Canvas not available')
      return
    }

    setIsSubmitting(true)

    try {
      // Convert canvas to base64
      const signatureBase64 = digitalSignatureService.canvasToBase64(canvas)

      // Validate signature
      const validation = digitalSignatureService.validateSignatureData(signatureBase64)
      if (!validation.isValid) {
        onSignatureComplete(false, validation.errors.join(', '))
        return
      }

      // Prepare signature data
      const signatureData: DigitalSignatureData = {
        guestId,
        confirmationCode,
        signatureBase64,
        agreementAccepted,
        timestamp: new Date().toISOString()
      }

      // Submit to backend
      const result = await digitalSignatureService.submitDigitalSignature(signatureData)
      onSignatureComplete(result.success, result.message)

    } catch (error) {
      console.error('Error submitting signature:', error)
      onSignatureComplete(false, 'Failed to submit signature. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
      <div className="space-y-6">
        {/* Agreement Text */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Terms and Conditions</h3>
          <div className="bg-gray-50 rounded-lg p-4 max-h-32 overflow-y-auto">
            <p className="text-sm text-gray-700 leading-relaxed">
              {agreementText || defaultAgreement}
            </p>
          </div>
          
          {/* Agreement Checkbox */}
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreementAccepted}
              onChange={(e) => setAgreementAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">
              I have read and agree to the terms and conditions above
            </span>
          </label>
        </div>

        {/* Signature Pad */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Digital Signature</h3>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <canvas
              ref={canvasRef}
              width={600}
              height={200}
              className="w-full h-48 border border-gray-200 rounded cursor-crosshair touch-none"
              style={{ touchAction: 'none' }}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <p className="text-sm text-gray-500 mt-2 text-center">
              Sign above with your mouse or finger
            </p>
          </div>

          {/* Control Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={clearSignature}
              className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={isSubmitting}
            >
              Clear Signature
            </button>
            
            <button
              type="button"
              onClick={submitSignature}
              disabled={!hasSignature || !agreementAccepted || isSubmitting}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Submit Signature'
              )}
            </button>
          </div>
        </div>

        {/* Status Messages */}
        {hasSignature && (
          <div className="flex items-center text-green-600 text-sm">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Signature captured
          </div>
        )}
      </div>
    </div>
  )
}

export default DigitalSignaturePad