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
    console.log('[firebase-messaging-sw.js] Payload data:', payload.data)
    console.log('[firebase-messaging-sw.js] Payload notification:', payload.notification)
    
    // Check if this is an incoming call notification
    if (payload.data && payload.data.callId) {
      console.log('[firebase-messaging-sw.js] Processing incoming call notification - callId:', payload.data.callId)
      
      // Send message to active tabs instead of showing notification
      self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clientList) => {
        console.log('[firebase-messaging-sw.js] Found clients:', clientList.length)
        
        let messageSent = false
        for (const client of clientList) {
          console.log('[firebase-messaging-sw.js] Checking client URL:', client.url)
          if (client.url.includes('/home')) {
            console.log('[firebase-messaging-sw.js] Sending INCOMING_CALL message to client:', client.url)
            console.log('[firebase-messaging-sw.js] Message payload being sent:', payload.data)
            client.postMessage({
              type: 'INCOMING_CALL',
              payload: payload.data
            })
            messageSent = true
            console.log('[firebase-messaging-sw.js] Message sent to client successfully')
          }
        }
        
        if (!messageSent) {
          console.log('[firebase-messaging-sw.js] No active home tab found, available URLs:', clientList.map(c => c.url))
        } else {
          console.log('[firebase-messaging-sw.js] Successfully sent message to active tab(s)')
        }
      }).catch(error => {
        console.error('[firebase-messaging-sw.js] Error sending message to clients:', error)
      })
      
      // Always return to prevent default notification behavior for incoming calls
      return
    } else {
      console.log('[firebase-messaging-sw.js] Not an incoming call notification - missing callId')
    }
    
    // For other types of notifications, show the browser notification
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
        if (client.url.includes('/home') && 'focus' in client) {
          // Send incoming call message to the focused client
          client.postMessage({
            type: 'INCOMING_CALL',
            payload: event.notification.data
          })
          return client.focus()
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/home')
      }
    })
  )
})
self.addEventListener('push', function(event) {
  console.log('[firebase-messaging-sw.js] Raw push event:', event);
  try {
    const data = event.data ? event.data.json() : {};
    console.log('[firebase-messaging-sw.js] Push event data:', data);

    // Show notification for all push events (including test from Firebase Console)
    const title = data.notification?.title || data.data?.title || 'New Message';
    const body = data.notification?.body || data.data?.body || 'You have a new notification';

    const notificationOptions = {
      body: body,
      icon: '/globe.avg',
      badge: '/globe.avg',
      data: data.data || {},
      tag: 'fcm-notification',
      requireInteraction: true,
      actions: [
        { action: 'open', title: 'Open' },
        { action: 'close', title: 'Close' }
      ]
    };

    self.registration.showNotification(title, notificationOptions);

    // Optionally, post message to all clients
    self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(clients => {
      clients.forEach(client => {
        client.postMessage({
          type: 'PUSH_EVENT',
          payload: data
        });
      });
    });
  } catch (err) {
    console.error('[firebase-messaging-sw.js] Error handling push event:', err);
  }
});
