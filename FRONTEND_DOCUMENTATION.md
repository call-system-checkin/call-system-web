# Call System Frontend - Documentation

## Overview
This document provides comprehensive documentation for the Call System Frontend application. The frontend is built using Next.js 15 with React 19, TypeScript, and Tailwind CSS, providing a modern web interface for the call management system.

**Framework:** Next.js 15 (App Router)  
**Runtime:** React 19  
**Language:** TypeScript  
**Styling:** Tailwind CSS  
**Development Port:** 3001  

---

## Project Architecture

### Technology Stack
- **Frontend Framework:** Next.js 15 with App Router
- **UI Library:** React 19 with TypeScript
- **Styling:** Tailwind CSS v4 with PostCSS
- **State Management:** React Context API
- **HTTP Client:** Axios for API communication
- **Real-time Communication:** Twilio Video SDK
- **Push Notifications:** Firebase Cloud Messaging (FCM)
- **Icons:** Lucide React + React Icons
- **UI Components:** Headless UI + Radix UI

### Key Dependencies
```json
{
  "next": "^15.3.5",
  "react": "^19.1.0",
  "typescript": "^5",
  "tailwindcss": "^4",
  "axios": "^1.10.0",
  "firebase": "^11.10.0",
  "twilio-video": "^2.31.0"
}
```

---

## Project Structure

### Root Directory
```
call-system-web1/
├── src/                     # Source code
├── public/                  # Static assets
├── .next/                   # Next.js build output
├── docker-compose.yml       # Docker development setup
├── dockerfile               # Container configuration
├── package.json             # Dependencies and scripts
├── next.config.ts           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

### Source Code Structure (`/src`)

#### Application Core (`/app`)
- **Layout & Pages:** App Router structure with layout.tsx and page components
- **Route Groups:** Organized by user roles and functionality
  - `(dashboard)/` - Main dashboard routes
  - `admin/` - Administrative interfaces
  - `guest/` - Guest user interfaces
  - `landing/` - Landing page
  - `login/` - Authentication pages
  - `signup/` - User registration

#### API Layer (`/api`)
- **auth.ts** - Authentication API functions
- **devices.ts** - Device management endpoints
- **rooms.ts** - Call/room management
- **notifications.ts** - Push notification handling
- **operators.ts** - Operator management
- **index.ts** - Centralized API exports

#### Components (`/components`)
- **calldashboard/** - Call management dashboard
- **callHistory/** - Call history components
- **common/** - Reusable UI components
- **device/** - Device management interfaces
- **guestInfor/** - Guest information displays
- **landing/** - Landing page components
- **layout/** - Layout and navigation components
- **registeredDeviceDashboard/** - Device dashboard
- **reservationAndListing/** - Property management
- **roomKeys/** - Room access management
- **troubleshooting/** - Support and debugging
- **videocall/** - Video calling interface

#### Services & Utilities
- **libs/** - Core libraries and configurations
- **services/** - Business logic and external integrations
- **hooks/** - Custom React hooks
- **context/** - React Context providers
- **types/** - TypeScript type definitions
- **utils/** - Helper functions and utilities
- **constants/** - Application constants

---

## Core Features & Modules

### 1. Authentication System
**Location:** `src/api/auth.ts`, `src/app/login/`, `src/app/signup/`

#### Supported Authentication Methods
- **Operator Login/Registration** - Staff authentication with department management
- **Guest Login/Registration** - Customer authentication with company details
- **JWT Token Management** - Access and refresh token handling
- **FCM Token Integration** - Push notification token management

#### Key Functions
```typescript
// Operator authentication
authApi.loginOperator(credentials)
authApi.registerOperator(operatorData)

// Guest authentication  
authApi.loginGuest(credentials)
authApi.registerGuest(guestData)

// Token management
authApi.refreshToken(tokenData)
authApi.updateFcmToken(fcmData)
```

### 2. Device Management
**Location:** `src/api/devices.ts`, `src/components/device/`

#### Device Operations
- Device registration and authentication
- Device status monitoring
- FCM token management for notifications
- Device type detection (mobile/web/tablet)

### 3. Call & Room Management
**Location:** `src/api/rooms.ts`, `src/components/videocall/`, `src/components/calldashboard/`

#### Call Features
- **Room Creation** - Generate call rooms with unique identifiers
- **Call History** - Paginated call logs with search and filtering
- **Video Calling** - Twilio-powered video communication
- **Call Recording** - Start/stop recording functionality
- **Real-time Status** - Live call status updates

#### Room Management
- Room access control and security
- Guest information display
- Operator assignment and management
- Call duration tracking

### 4. Real-time Notifications
**Location:** `src/hooks/use-fcm.ts`, `src/services/fcm-service.ts`

#### Firebase Cloud Messaging Integration
- **Push Notifications** - Incoming call alerts
- **Foreground Messages** - In-app notification handling
- **Token Management** - FCM token storage and updates
- **Permission Handling** - Notification permission requests

#### Custom Hook: `useFCM`
```typescript
const {
  token,
  permission,
  isSupported,
  requestPermission,
  getFCMToken,
  storeFCMToken,
  sendTestNotification
} = useFCM(operatorId);
```

### 5. Guest Information Management
**Location:** `src/components/guestInfor/`, `src/types/index.ts`

#### Guest Data Handling
- **Personal Information** - Name, email, phone, language preferences
- **Passport Integration** - Document upload and verification
- **Room Assignments** - Current room tracking
- **Activity Status** - Online/offline status management

### 6. Dashboard Interfaces
**Location:** `src/components/calldashboard/`, `src/app/(dashboard)/`

#### Admin Dashboard
- **Device Management** - Register and monitor devices
- **Call Analytics** - Call statistics and performance metrics
- **Operator Management** - Staff scheduling and availability
- **System Monitoring** - Health checks and status overview

#### Operator Dashboard
- **Active Calls** - Current call management
- **Call Queue** - Pending call notifications
- **Guest Information** - Caller details and history
- **Quick Actions** - Accept, decline, transfer calls

### 7. Reservation & Listing System
**Location:** `src/components/reservationAndListing/`

#### Property Management
- **Listing Creation** - Property information management
- **Reservation Tracking** - Booking status and scheduling
- **Availability Management** - Room/property availability
- **Guest Assignment** - Link guests to properties

---

## State Management

### React Context Providers
**Location:** `src/context/`

#### Call Context
```typescript
// Call state management
const callContext = {
  activeCall: CallState,
  callHistory: CallHistory[],
  joinCall: (callId: string) => void,
  endCall: () => void,
  updateCallStatus: (status: CallStatus) => void
}
```

### Custom Hooks
**Location:** `src/hooks/`

#### Available Hooks
- **`use-fcm.ts`** - Firebase Cloud Messaging management
- **`use-operator-session.ts`** - Operator session tracking
- **`api/`** - API-specific hooks for data fetching
- **`twilio/`** - Twilio integration hooks

---

## API Integration

### HTTP Client Configuration
**Location:** `src/libs/axios.ts`

#### Base Configuration
- **Base URL:** Backend API endpoint
- **Request Interceptors** - JWT token attachment
- **Response Interceptors** - Error handling and token refresh
- **Timeout Handling** - Request timeout management

### API Service Layer
**Location:** `src/api/`

#### Centralized API Management
```typescript
// Export all API modules
export * from './auth';
export * from './rooms';
export * from './devices';
export * from './notifications';
export * from './operators';
```

### Error Handling
**Location:** `src/utils/error-handler.ts`

#### Error Management Strategy
- **Network Errors** - Connection and timeout handling
- **Authentication Errors** - Token expiration and refresh
- **Validation Errors** - Form validation and user feedback
- **Server Errors** - Backend error response handling

---

## Real-time Features

### Twilio Video Integration
**Location:** `src/components/videocall/`, `src/libs/firebase-video-call.js`

#### Video Call Capabilities
- **Room Connection** - Join/leave video rooms
- **Media Controls** - Camera, microphone, speaker management
- **Screen Sharing** - Desktop/window sharing functionality
- **Recording Integration** - Start/stop call recording

### WebSocket Communication
- **Real-time Updates** - Live call status changes
- **Notification Delivery** - Instant message delivery
- **Presence Management** - User online/offline status

### Firebase Integration
**Location:** `src/libs/firebase.ts`

#### Firebase Services
- **Cloud Messaging** - Push notifications
- **Firestore** - Real-time database sync
- **Authentication** - Firebase Auth integration
- **Storage** - File upload and management

---

## User Interface Design

### Styling Framework
**Technology:** Tailwind CSS v4 with PostCSS

#### Design System
- **Responsive Design** - Mobile-first approach
- **Component Library** - Reusable UI components
- **Theme Configuration** - Color schemes and typography
- **Utility Classes** - Tailwind utility-first approach

### UI Component Architecture
**Location:** `src/components/common/`

#### Component Categories
- **Layout Components** - Navigation, headers, footers
- **Form Components** - Inputs, buttons, validation
- **Data Display** - Tables, lists, cards
- **Feedback Components** - Alerts, notifications, modals
- **Media Components** - Video players, image displays

### Icon System
**Libraries:** Lucide React + React Icons

#### Icon Usage
- **Lucide React** - Primary icon library for UI elements
- **React Icons** - Additional icons for specific use cases
- **Custom Icons** - Brand-specific iconography

---

## Security Implementation

### Authentication Security
- **JWT Token Handling** - Secure token storage and transmission
- **Token Refresh** - Automatic token renewal
- **Route Protection** - Protected routes and role-based access
- **Device Authentication** - Device-specific API key validation

### Data Protection
- **Input Validation** - Client-side form validation
- **XSS Prevention** - Content sanitization
- **CSRF Protection** - Cross-site request forgery prevention
- **Secure Headers** - Security header configuration

### Device Security
**Location:** `src/app/page.tsx`

#### Device Token Validation
```typescript
// Security validation for device tokens
if (!decodedToken.includes(':') || decodedToken.split(':').length !== 2) {
  // Invalid token format detection
}

// IV validation (32 hex characters)
// Encrypted payload validation (minimum 64 characters)
```

---

## Environment Configuration

### Environment Variables
**Location:** `.env`, `.env.local`

#### Required Configuration
```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXT_PUBLIC_API_TIMEOUT=30000

# Twilio Configuration
NEXT_PUBLIC_TWILIO_ACCOUNT_SID=
NEXT_PUBLIC_TWILIO_VIDEO_ROOM_NAME=
```

### Development Scripts
**Location:** `package.json`

#### Available Commands
```bash
# Development
npm run dev          # Start development server on port 3001

# Production
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint for code quality
```

---

## Build & Deployment

### Docker Configuration
**Files:** `dockerfile`, `docker-compose.yml`, `docker-compose.prod.yml`

#### Development Setup
```bash
# Start development environment
docker-compose up -d

# Production deployment
docker-compose -f docker-compose.prod.yml up -d
```

### Next.js Configuration
**Location:** `next.config.ts`

#### Build Optimization
- **Image Optimization** - Automatic image optimization
- **Bundle Analysis** - Build size optimization
- **Static Generation** - Pre-rendered pages for performance
- **Server-side Rendering** - Dynamic content rendering

### TypeScript Configuration
**Location:** `tsconfig.json`

#### Type Safety
- **Strict Mode** - Enhanced type checking
- **Path Mapping** - Absolute imports with @ prefix
- **Build Validation** - Type checking during build

---

## Performance Optimization

### Code Splitting
- **Dynamic Imports** - Lazy loading of components
- **Route-based Splitting** - Page-level code splitting
- **Component Splitting** - Large component optimization

### Caching Strategy
- **API Response Caching** - Reduce backend requests
- **Static Asset Caching** - Browser cache optimization
- **Service Worker** - Offline functionality with Firebase messaging

### Bundle Optimization
- **Tree Shaking** - Remove unused code
- **Minification** - Compressed production builds
- **Asset Optimization** - Optimized images and fonts

---

## Testing Strategy

### Testing Framework
- **Unit Testing** - Component and function testing
- **Integration Testing** - API and service integration
- **E2E Testing** - End-to-end user flow testing

### Quality Assurance
- **ESLint Configuration** - Code quality enforcement
- **TypeScript Validation** - Type safety verification
- **Prettier Integration** - Code formatting consistency

---

## Monitoring & Analytics

### Error Tracking
- **Client-side Error Monitoring** - React error boundaries
- **API Error Logging** - Request/response error tracking
- **Performance Monitoring** - Core Web Vitals tracking

### User Analytics
- **Usage Tracking** - Feature usage analytics
- **Performance Metrics** - Load time and interaction tracking
- **Conversion Tracking** - User journey analysis

---

## Maintenance & Support

### Code Organization
- **Modular Architecture** - Maintainable code structure
- **Documentation** - Inline code documentation
- **Version Control** - Git-based version management

### Development Workflow
- **Feature Branches** - Isolated feature development
- **Code Reviews** - Peer review process
- **Continuous Integration** - Automated testing and deployment

---

## Browser Compatibility

### Supported Browsers
- **Chrome** - Latest 2 versions
- **Firefox** - Latest 2 versions
- **Safari** - Latest 2 versions
- **Edge** - Latest 2 versions

### Progressive Enhancement
- **Core Functionality** - Works without JavaScript
- **Enhanced Features** - Progressive enhancement with JS
- **Responsive Design** - Works on all device sizes

---

## Troubleshooting

### Common Issues
**Location:** `src/components/troubleshooting/`

#### Debug Components
- **Device Connectivity** - Network and device testing
- **Audio/Video Testing** - Media device verification
- **Notification Testing** - FCM functionality testing
- **API Connectivity** - Backend connection testing

### Development Tools
- **React DevTools** - Component debugging
- **Redux DevTools** - State inspection (if applicable)
- **Network Tab** - API request monitoring
- **Console Logging** - Debug information output

---

*Last Updated: September 15, 2025*  
*Frontend Version: 1.0.0*  
*Next.js Version: 15.3.5*  
*Environment: Production Ready*
