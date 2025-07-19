// Guest and Passport Information
export interface Guest {
  _id: string
  name: string
  email: string
  phone: string
  language: string
  currentRoomId?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PassportInfo {
  _id: string
  guestId: string
  passportNumber: string
  country: string
  expiryDate: Date
  imageUrl: string
  status: "active" | "expired" | "invalid"
  verifiedAt?: Date
}

// Room Management
export interface Room {
  _id: string
  roomCode: string
  listingId: string
  status: "available" | "occupied" | "maintenance"
  language: string
  twilioRoomSid: string
  guestJoinedAt?: Date
  operatorJoinedAt?: Date
  startedAt?: Date
  endedAt?: Date
  createdAt: Date
}

// Listing/Property Information
export interface Listing {
  _id: string
  title: string
  company: string
  hostName: string
  hostEmail: string
  buildingName: string
  description: string
  status: "active" | "inactive"
  category: string
  createdAt: Date
}

// Reservation System
export interface Reservation {
  _id: string
  guestId: string
  operatorId: string
  roomId: string
  startTime: Date
  endTime: Date
  status: "pending" | "confirmed" | "completed" | "cancelled"
  createdAt: Date
}

// Operator Management
export interface Operator {
  _id: string
  name: string
  email: string
  passwordHash: string
  status: "active" | "inactive"
  avatarUrl?: string
  currentRoomId?: string
  isAvailable: boolean
  lastActiveAt: Date
  createdAt: Date
}

export interface OperatorLanguage {
  operatorId: string
  language: string
}

// Device Management for Video Calls
export interface DeviceInfo {
  _id: string
  operatorId: string
  deviceType: "camera" | "microphone" | "speaker"
  fcmToken: string
  createdAt: Date
}

// Video Call Session
export interface VideoCallSession {
  id: string
  roomId: string
  guestId: string
  operatorId?: string
  status: "waiting" | "connected" | "ended"
  startTime: Date
  endTime?: Date
  guestJoinedAt?: Date
  operatorJoinedAt?: Date
  hasGuestPhoto: boolean
  hasIdentificationPhoto: boolean
  hasSignature: boolean
  confirmationCode?: string
  reservationInfo?: {
    reference: string
    representativeGuests: number
    reservationDate: Date
    checkInDate: Date
    checkOutDate: Date
    numberOfGuests: number
  }
  listingInfo?: {
    companyName: string
    hostName: string
    hostEmail: string
    buildingName: string
  }
}

// API Response Types
export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
  meta?: {
    page: number
    limit: number
    total: number
  }
}

export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

// Call System Status
export type CallStatus = 
  | "No Answer"
  | "Cancelled by Guest"
  | "Active"
  | "Connected"
  | "Waiting"
  | "Ended"

export type CallLanguage = 
  | "English"
  | "Japanese"
  | "Korean"
  | "Chinese"
  | "Spanish"
  | "French"
  | "German"
  | "Italian"
  | "Portuguese"
  | "Russian"
  | "Arabic"
  | "Hindi"
  | "Thai"
  | "Vietnamese"
  | "Other"

// Guest Verification Status
export interface GuestVerification {
  hasPhoto: boolean
  hasIdentification: boolean
  hasSignature: boolean
  verificationComplete: boolean
}