// Give the service worker access to Firebase Messaging.
// Note: These must be matching the version of the main app, but importing from CDN for SW is standard.
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
    apiKey: "AIzaSyAHqSWqk_GPuUw2abliS5K-zb-zGP87V6s",
    authDomain: "yumcart-1910.firebaseapp.com",
    projectId: "yumcart-1910",
    storageBucket: "yumcart-1910.firebasestorage.app",
    messagingSenderId: "23248344617",
    appId: "1:23248344617:web:5065f4c45133acb7faee38",
};

firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    // Customize notification here
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/icons/icon-192x192.png'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
