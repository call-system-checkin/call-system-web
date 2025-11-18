import axiosInstance from '@/libs/axios'

export interface DigitalSignatureData {
  guestId: string
  confirmationCode: string
  signatureBase64: string
  agreementAccepted: boolean
  timestamp: string
  deviceInfo?: {
    userAgent: string
    deviceType: string
    ipAddress?: string
  }
}

export interface PassportVerificationData {
  guestId: string
  confirmationCode: string
  passportImageBase64: string
  selfieImageBase64: string
  passportInfo: {
    documentNumber?: string
    fullName?: string
    nationality?: string
    dateOfBirth?: string
    expiryDate?: string
    address?: string
    occupation?: string
    age?: number
    gender?: string
    country?: string
    phone?: string
    previousStay?: string
    nextStay?: string
  }
  timestamp: string
}

export class DigitalSignatureService {
  private static instance: DigitalSignatureService

  static getInstance(): DigitalSignatureService {
    if (!DigitalSignatureService.instance) {
      DigitalSignatureService.instance = new DigitalSignatureService()
    }
    return DigitalSignatureService.instance
  }

  /**
   * Submit digital signature to backend using existing save_signature endpoint
   */
  async submitDigitalSignature(data: DigitalSignatureData): Promise<{
    success: boolean
    message: string
    signatureId?: string
  }> {
    try {
      const response = await axiosInstance.post('/online-checkin/save_signature', {
        code_confirmed: data.confirmationCode,
        signature: data.signatureBase64 // Your endpoint expects base64 in 'signature' field
      }, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key',
          'Content-Type': 'application/json'
        }
      })

      const responseData = response.data as any

      if (responseData?.status === 'success') {
        return {
          success: true,
          message: responseData.message || 'Digital signature submitted successfully',
          signatureId: responseData.filePath || `sig_${Date.now()}`
        }
      } else {
        return {
          success: false,
          message: responseData?.message || 'Failed to submit digital signature'
        }
      }
    } catch (error: any) {
      console.error('Digital signature submission failed:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to submit digital signature'
      }
    }
  }

  /**
   * Submit passport verification data
   */
  async submitPassportVerification(data: PassportVerificationData): Promise<{
    success: boolean
    message: string
    verificationId?: string
  }> {
    try {
      console.log('Starting passport verification process...')
      
      // Step 1: Create passport record with document info (no images)
      const passportData = {
        guest_id: data.guestId,
        confirmation_code: data.confirmationCode,
        full_name: data.passportInfo?.fullName || '',
        gender: data.passportInfo?.gender || 'not provided',
        age: data.passportInfo?.age || this.calculateAge(data.passportInfo?.dateOfBirth || ''),
        occupation: data.passportInfo?.occupation || '',
        passport_no: data.passportInfo?.documentNumber,  // Changed from passport_number to passport_no
        nationality: data.passportInfo?.nationality,
        country: data.passportInfo?.country,
        date_of_birth: data.passportInfo?.dateOfBirth || '',
        expiry_date: data.passportInfo?.expiryDate || '',
        address: data.passportInfo?.address || '',
        phone_number: data.passportInfo?.phone || '',  // ADDED - was missing!
        previous_stay_location: data.passportInfo?.previousStay || '',  // ADDED - was missing!
        next_stay_location: data.passportInfo?.nextStay || '',  // ADDED - was missing!
        verified_at: new Date().toISOString()
      }

      console.log('Creating passport record...')
      const createResponse = await axiosInstance.post('/online-checkin/save_passport', passportData, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key',
          'Content-Type': 'application/json'
        }
      })

      const createData = createResponse.data as any
      if (createData?.status !== 'success') {
        return {
          success: false,
          message: 'Failed to create passport record'
        }
      }

      const passportId = createData?.data?.passport?.id
      if (!passportId) {
        return {
          success: false,
          message: 'Passport record created but no ID returned'
        }
      }

      console.log('Passport record created with ID:', passportId)

      // Step 2: Compress and upload images separately using FormData
      console.log('Compressing images before upload...')
      
      // Compress images to reduce size (quality 0.6, max 1024px)
      const compressedPassport = await this.compressBase64Image(data.passportImageBase64, 0.6, 1024)
      const compressedSelfie = await this.compressBase64Image(data.selfieImageBase64, 0.6, 1024)
      
      console.log('Images compressed. Original passport size:', data.passportImageBase64.length, 'Compressed:', compressedPassport.length)
      console.log('Images compressed. Original selfie size:', data.selfieImageBase64.length, 'Compressed:', compressedSelfie.length)
      
      console.log('Uploading passport and selfie images...')
      
      const formData = new FormData()
      formData.append('id', passportId)
      
      // Convert compressed base64 to Blob for passport photo
      const passportBlob = this.base64ToBlob(compressedPassport, 'image/jpeg')
      formData.append('passport_photo', passportBlob, 'passport.jpg')
      
      // Convert compressed base64 to Blob for selfie
      const selfieBlob = this.base64ToBlob(compressedSelfie, 'image/jpeg')
      formData.append('selfie_photo', selfieBlob, 'selfie.jpg')

      const uploadResponse = await axiosInstance.post('/online-checkin/upload_passport', formData, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key',
          'Content-Type': 'multipart/form-data'
        },
        timeout: 60000 // Increase timeout to 60 seconds for large uploads
      })

      const uploadData = uploadResponse.data as any
      if (uploadData?.status === 'success') {
        console.log('Images uploaded successfully')
        return {
          success: true,
          message: 'Passport verification completed successfully',
          verificationId: passportId
        }
      } else {
        return {
          success: false,
          message: 'Images upload failed'
        }
      }

    } catch (error: any) {
      console.error('Passport verification submission failed:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to submit passport verification'
      }
    }
  }

  /**
   * Convert base64 string to Blob for file upload
   */
  private base64ToBlob(base64: string, contentType: string = 'image/jpeg'): Blob {
    // Remove data URL prefix if present
    const base64Data = base64.replace(/^data:image\/\w+;base64,/, '')
    
    // Decode base64
    const byteCharacters = atob(base64Data)
    const byteNumbers = new Array(byteCharacters.length)
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    
    const byteArray = new Uint8Array(byteNumbers)
    return new Blob([byteArray], { type: contentType })
  }

  /**
   * Get confirmation code status and required steps
   */
  async getConfirmationStatus(confirmationCode: string): Promise<{
    success: boolean
    data?: {
      hasDigitalSignature: boolean
      hasPassportVerification: boolean
      isCheckInComplete: boolean
      guestInfo?: any
      reservationInfo?: any
    }
    message?: string
  }> {
    try {
      // Use your existing reservation search endpoint
      const response = await axiosInstance.post('/online-checkin/search_reservations', {
        code_confirmed: confirmationCode
      }, {
        headers: {
          'X-API-KEY': 'your_default_device_api_key' // Use the same key from your backend
        }
      })
      
      if ((response.data as any)?.status === 'success' && (response.data as any)?.data?.reservation) {
        const reservation = (response.data as any).data.reservation
        
        return {
          success: true,
          data: {
            hasDigitalSignature: false, // Will be updated when you implement signature storage
            hasPassportVerification: false, // Will be updated when you implement verification storage  
            isCheckInComplete: reservation.status === 'Completed',
            guestInfo: {
              name: reservation.guest_name,
              email: reservation.guest_email,
              phone: reservation.guest_phone
            },
            reservationInfo: reservation
          }
        }
      } else {
        return {
          success: false,
          message: 'Reservation not found'
        }
      }
    } catch (error: any) {
      console.error('Failed to get confirmation status:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get confirmation status'
      }
    }
  }

  /**
   * Complete check-in process
   */
  async completeCheckIn(confirmationCode: string, additionalData?: any): Promise<{
    success: boolean
    message: string
    checkInId?: string
  }> {
    try {
      // For now, we'll just return success since you don't have a specific complete-checkin endpoint
      // You can later integrate this with your reservation update system
      console.log('Check-in completed for confirmation code:', confirmationCode)
      
      const checkInId = `checkin_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
      
      return {
        success: true,
        message: 'Check-in completed successfully',
        checkInId
      }
    } catch (error: any) {
      console.error('Check-in completion failed:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to complete check-in'
      }
    }
  }

  /**
   * Convert canvas signature to base64
   */
  canvasToBase64(canvas: HTMLCanvasElement, format: string = 'image/png'): string {
    return canvas.toDataURL(format)
  }

  /**
   * Validate signature data before submission
   */
  validateSignatureData(signatureBase64: string): {
    isValid: boolean
    errors: string[]
  } {
    const errors: string[] = []

    if (!signatureBase64 || signatureBase64.length < 50) {
      errors.push('Signature is required and must not be empty')
    }

    if (!signatureBase64.startsWith('data:image/')) {
      errors.push('Invalid signature format')
    }

    // Check if signature is just a blank canvas (common issue)
    const blankCanvasBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    if (signatureBase64 === blankCanvasBase64) {
      errors.push('Please provide a valid signature')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Validate passport verification data
   */
  validatePassportData(passportBase64: string, selfieBase64: string): {
    isValid: boolean
    errors: string[]
  } {
    const errors: string[] = []

    if (!passportBase64 || !passportBase64.startsWith('data:image/')) {
      errors.push('Valid passport image is required')
    }

    if (!selfieBase64 || !selfieBase64.startsWith('data:image/')) {
      errors.push('Valid selfie image is required')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Compress base64 image for better performance
   */
  compressBase64Image(base64: string, quality: number = 0.7, maxSize: number = 800): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      const img = new Image()

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = (height * maxSize) / width
            width = maxSize
          } else {
            width = (width * maxSize) / height
            height = maxSize
          }
        }

        canvas.width = width
        canvas.height = height

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height)
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality)
        resolve(compressedBase64)
      }

      img.src = base64
    })
  }

  /**
   * Get device information for audit trail
   */
  private getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      deviceType: this.detectDeviceType(),
      screenResolution: `${screen.width}x${screen.height}`,
      timestamp: new Date().toISOString()
    }
  }

  /**
   * Detect device type
   */
  private detectDeviceType(): string {
    const userAgent = navigator.userAgent.toLowerCase()
    
    if (/tablet|ipad|playbook|silk/.test(userAgent)) {
      return 'tablet'
    }
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/.test(userAgent)) {
      return 'mobile'
    }
    return 'desktop'
  }

  /**
   * Calculate age from date of birth
   */
  private calculateAge(dateOfBirth: string): number {
    if (!dateOfBirth) return 0
    
    const birthDate = new Date(dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age > 0 ? age : 0
  }
}

export const digitalSignatureService = DigitalSignatureService.getInstance()