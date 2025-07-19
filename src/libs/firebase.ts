// firebase.ts
import { initializeApp, getApps } from "firebase/app"
import { getMessaging, isSupported } from "firebase/messaging"
import { getFirestore } from "firebase/firestore"  // ✅ Import Firestore

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
}

import type { FirebaseApp } from "firebase/app"

let app: FirebaseApp | null = null
import type { Messaging } from "firebase/messaging"

let messaging: Messaging | null = null
import type { Firestore } from "firebase/firestore"

let db: Firestore | null = null  // ✅ Firestore instance

type FirebaseConfig = {
  apiKey?: string
  authDomain?: string
  projectId?: string
  storageBucket?: string
  messagingSenderId?: string
  appId?: string
  measurementId?: string
}

const validateFirebaseConfig = (config: FirebaseConfig) => {
  const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId']
  const missingFields = requiredFields.filter(field => !config[field as keyof FirebaseConfig])
  
  if (missingFields.length > 0) {
    console.error('Missing Firebase configuration fields:', missingFields)
    return false
  }
  return true
}

if (validateFirebaseConfig(firebaseConfig)) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

    if (typeof window !== "undefined") {
      isSupported().then((supported) => {
        if (supported) {
          messaging = getMessaging(app!)
          console.log('✅ Firebase messaging initialized')
        } else {
          console.warn('⚠️ Firebase messaging not supported')
        }
      }).catch((error) => {
        console.error('🔥 Messaging support check error:', error)
      })
    }

    db = getFirestore(app) // ✅ Initialize Firestore

  } catch (error) {
    console.error('🔥 Firebase initialization error:', error)
  }
} else {
  console.warn('⚠️ Firebase not initialized due to missing config')
}

export { messaging, db } // ✅ Export db here
export default app
