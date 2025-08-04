'use client'

import { useState, useEffect } from "react"
import { fcmService } from "@/services/fcm-service"
import { MessagePayload } from "firebase/messaging"

interface UseFCMReturn {
  onMessage(handleForegroundMessage: (payload: any) => void): unknown
  token: string | null
  permission: NotificationPermission | null
  isSupported: boolean
  requestPermission: () => Promise<NotificationPermission>
  getFCMToken: () => Promise<string | null>
  storeFCMToken: (operatorId: string, deviceType?: "camera" | "microphone" | "speaker") => Promise<boolean>
  sendTestNotification: (message: string) => Promise<boolean>
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function useFCM(operatorId?: string): UseFCMReturn {
  const [token, setToken] = useState<string | null>(null)
  const [permission, setPermission] = useState<NotificationPermission | null>(null)
  const [isSupported, setIsSupported] = useState<boolean>(false)

  useEffect(() => {
    // Check if notifications are supported
    if (typeof window !== "undefined" && "Notification" in window) {
      setIsSupported(true)
      setPermission(Notification.permission)
    }

    // Set up foreground message listener
    fcmService.onForegroundMessage((payload: MessagePayload) => {
      console.log("Foreground message received:", payload)
      
      // Show local notification for foreground messages
      if (payload.notification) {
        fcmService.showLocalNotification(
          payload.notification.title || "New Notification",
          payload.notification.body || "You have a new message"
        )
      }
    })
  }, [])

  const requestPermission = async (): Promise<NotificationPermission> => {
    const perm = await fcmService.requestNotificationPermission()
    setPermission(perm)
    return perm
  }

  const getFCMToken = async (): Promise<string | null> => {
    const newToken = await fcmService.getFCMToken()
    setToken(newToken)
    return newToken
  }

  const storeFCMToken = async (
    opId: string, 
    deviceType: "camera" | "microphone" | "speaker" = "camera"
  ): Promise<boolean> => {
    return await fcmService.storeFCMToken(opId, deviceType)
  }

  const sendTestNotification = async (message: string): Promise<boolean> => {
    return await fcmService.sendTestNotification(message)
  }

  const onMessage = (callback: (payload: any) => void) => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      import('firebase/messaging').then(({ getMessaging, onMessage }) => {
        // Use fcmService to get messaging instance if available
        if (fcmService.getMessagingInstance) {
          const messaging = fcmService.getMessagingInstance()
          if (messaging) {
            onMessage(messaging, callback)
          }
        }
      }).catch(error => {
        console.warn('[useFCM] Error setting up onMessage:', error)
      })
    }
  }

  return {
    token,
    permission,
    isSupported,
    requestPermission,
    getFCMToken,
    storeFCMToken,
    sendTestNotification,
    onMessage,
  }
}

// Hook specifically for call notifications
export function useCallNotifications(operatorId: string) {
  const fcm = useFCM(operatorId)

  useEffect(() => {
    if (operatorId && fcm.permission === "granted") {
      // Automatically get and store FCM token when operator is available
      fcm.getFCMToken().then((token) => {
        if (token) {
          fcm.storeFCMToken(operatorId, "camera")
        }
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [operatorId, fcm.permission])

  const enableNotifications = async (): Promise<boolean> => {
    try {
      const permission = await fcm.requestPermission()
      if (permission === "granted") {
        const token = await fcm.getFCMToken()
        if (token) {
          return await fcm.storeFCMToken(operatorId, "camera")
        }
      }
      return false
    } catch (error) {
      console.error("Error enabling notifications:", error)
      return false
    }
  }

  return {
    ...fcm,
    enableNotifications,
  }
}
