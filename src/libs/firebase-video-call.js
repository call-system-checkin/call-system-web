// Firebase Cloud Messaging Service Worker
console.log('Service Worker: Firebase messaging SW loaded')

// Import Firebase scripts for service worker
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js')

// Initialize Firebase in service worker
const firebaseConfig = {
  apiKey: "AIzaSyAutsPy9p9PL26XXzI4pJ_Mn7LUKzZxjoQ",
  authDomain: "call-system-operation.firebaseapp.com",
  projectId: "call-system-operation",
  storageBucket: "call-system-operation.firebasestorage.app",
  messagingSenderId: "208871479189",
  appId: "1:208871479189:web:43d278926685a4db7f489c",
  measurementId: "G-4YZBZMKY4R"
}

try {
  firebase.initializeApp(firebaseConfig)
  console.log('Service Worker: Firebase initialized')

  // Retrieve an instance of Firebase Messaging
  const messaging = firebase.messaging()

  // Handle background messages
  messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message:', payload)
    
    const title = payload.notification?.title || payload.data?.title || 'New Message'
    const body = payload.notification?.body || payload.data?.body || 'You have a new notification'
    
    const notificationOptions = {
      body: body,
      icon: '/globe.avg',
      badge: '/globe.avg',
      data: payload.data || {},
      tag: 'fcm-notification',
      requireInteraction: true,
      actions: [
        { action: 'open', title: 'Open' },
        { action: 'close', title: 'Close' }
      ]
    }

    self.registration.showNotification(title, notificationOptions)
  })

  onMessage(messaging, (payload) => {
    console.log("Message received with payload: ", payload);

    // Trigger incoming call UI directly
    if (payload.data && payload.data.callId) {
      window.dispatchEvent(new CustomEvent("incoming-call", {
        detail: {
          callId: payload.data.callId,
          operatorId: payload.data.operatorId,
          timestamp: payload.data.timestamp,
          language: payload.data.language || 'en'
        }
      }));
    }
  });
} catch (error) {
  console.error('Service Worker: Firebase initialization failed:', error)
}

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received.')
  event.notification.close()

  if (event.action === 'close') {
    return
  }

  event.waitUntil(
    clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/home/') && 'focus' in client) {
          return client.focus()
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/home/')
      }
    })
  )
})