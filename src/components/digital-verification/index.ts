// Digital Verification Components
export { default as DigitalSignaturePad } from './DigitalSignaturePad'
export { default as PassportVerification } from './PassportVerification'
export { default as CheckInProcess } from './CheckInProcess'
export { default as CameraCapture } from './CameraCapture'
export { default as PhotoPreview } from './PhotoPreview'
export { default as DocumentForm } from './DocumentForm'

export type { DocumentInfo } from './DocumentForm'

// Types and Services
export type {
  DigitalSignatureData,
  PassportVerificationData
} from '@/services/digital-signature.service'

export { 
  digitalSignatureService,
  DigitalSignatureService
} from '@/services/digital-signature.service'