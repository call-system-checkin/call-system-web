import { initializeApp, getApps } from "firebase/app"
import { getMessaging, isSupported } from "firebase/messaging"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
}

// Validate required Firebase config
const validateFirebaseConfig = (config: any) => {
  const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId']
  const missingFields = requiredFields.filter(field => !config[field])
  
  if (missingFields.length > 0) {
    console.error('Missing Firebase configuration fields:', missingFields)
    return false
  }
  return true
}

// Initialize Firebase only if config is valid
let app: any = null
let messaging: any = null

if (validateFirebaseConfig(firebaseConfig)) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
    
    // Initialize messaging only on client side
    if (typeof window !== "undefined") {
      isSupported().then((supported) => {
        if (supported) {
          messaging = getMessaging(app)
          console.log('Firebase messaging initialized successfully')
        } else {
          console.warn('Firebase messaging is not supported in this browser')
        }
      }).catch((error) => {
        console.error('Error checking Firebase messaging support:', error)
      })
    }
  } catch (error) {
    console.error('Firebase initialization error:', error)
  }
} else {
  console.warn('Firebase not initialized due to missing configuration. Please check your environment variables.')
}

export { messaging }
export default app
