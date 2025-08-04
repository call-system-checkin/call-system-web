import { getToken, onMessage, MessagePayload } from "firebase/messaging"
import { messaging } from "@/libs/firebase"
import axiosInstance from "@/libs/axios"

export class FCMService {
  private static instance: FCMService
  private vapidKey: string
  getMessagingInstance: any

  constructor() {
    this.vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || ""
    console.log('🔑 FCM Service initializing with VAPID key:', this.vapidKey ? `${this.vapidKey.substring(0, 10)}...` : 'Missing')
    
    if (!this.vapidKey) {
      console.warn('⚠️ VAPID key not found. FCM notifications may not work properly.')
    }
  }

  static getInstance(): FCMService {
    if (!FCMService.instance) {
      FCMService.instance = new FCMService()
    }
    return FCMService.instance
  }

  /**
   * Check if FCM is properly configured and supported
   */
  isConfigured(): boolean {
    const configured = !!(messaging && this.vapidKey)
    console.log('🔍 FCM Configuration check:', {
      messaging: !!messaging,
      vapidKey: !!this.vapidKey,
      configured
    })
    return configured
  }

  /**
   * Get FCM token for the current device
   */
  async getFCMToken(): Promise<string | null> {
    try {
      if (!this.isConfigured()) {
        console.warn("Firebase messaging is not properly configured")
        return null
      }

      // Request notification permission
      const permission = await this.requestNotificationPermission()
      if (permission !== "granted") {
        console.warn("Notification permission not granted")
        return null
      }

      if (!messaging) {
        console.warn("Firebase messaging is not initialized")
        return null
      }
      const token = await getToken(messaging, {
        vapidKey: this.vapidKey
      })

      if (token) {
        console.log("✅ FCM Token obtained successfully, fcm_token:", token)
        return token
      } else {
        console.warn("⚠️ No registration token available")
        return null
      }
    } catch (error) {
      console.error("❌ Error getting FCM token:", error)
      return null
    }
  }

  /**
   * Request notification permission from the user
   */
  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) {
      console.warn("This browser does not support notifications")
      return "denied"
    }

    if (Notification.permission === "granted") {
      return "granted"
    }

    if (Notification.permission === "denied") {
      return "denied"
    }

    // Request permission
    try {
      const permission = await Notification.requestPermission()
      return permission
    } catch (error) {
      console.error("❌ Error requesting notification permission:", error)
      return "denied"
    }
  }

  /**
   * Listen for foreground messages
   */
  onForegroundMessage(callback: (payload: MessagePayload) => void): void {
    if (!messaging) {
      console.warn("Firebase messaging is not configured properly")
      return
    }

    try {
      onMessage(messaging, (payload) => {
        console.log("📬 Foreground message received:", payload)
        callback(payload)
      })
    } catch (error) {
      console.error("❌ Error setting up foreground message listener:", error)
    }
  }

  /**
   * Store FCM token for the current operator/device
   */
  async storeFCMToken(operatorId: string, deviceType: "camera" | "microphone" | "speaker" = "camera"): Promise<boolean> {
    try {
      const token = await this.getFCMToken()
      if (!token) {
        return false
      }

      // Use axiosInstance instead of apiClient
   await axiosInstance.post('/auth/fcm-token', {
        fcm_token: token,
        device_type: deviceType,
      })

      console.log("✅ FCM token stored successfully")
      return true
    } catch (error) {
      console.error("❌ Error storing FCM token:", error)
      return false
    }
  }

  /**
   * Send test notification to verify FCM setup
   */
  async sendTestNotification(message: string): Promise<boolean> {
    try {
      const response = await axiosInstance.post('/notifications/test', {
        title: "Test Notification",
        body: message,
      })

      return response.status === 200
    } catch (error) {
      console.error("❌ Error sending test notification:", error)
      return false
    }
  }

  /**
   * Show local notification (for testing)
   */
  showLocalNotification(title: string, body: string, icon?: string): void {
    if (!("Notification" in window)) {
      console.warn("This browser does not support notifications")
      return
    }

    if (Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon: icon || "/icons/icon-192x192.png",
        badge: "/icons/badge-72x72.png",
        tag: "call-system-notification",
        requireInteraction: true,
      })
    }
  }
}

export const fcmService = FCMService.getInstance()
     