"use client";

import { useEffect, useState } from 'react';
import { getToken, onMessage } from 'firebase/messaging'; // Import from 'firebase/messaging'
import { messaging } from '@/lib/firebase';

const useFcmToken = () => {
    const [token, setToken] = useState<string | null>(null);
    const [notificationPermissionStatus, setNotificationPermissionStatus] = useState<NotificationPermission>('default');

    useEffect(() => {
        const retrieveToken = async () => {
            try {
                if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                    const permission = await Notification.requestPermission();
                    setNotificationPermissionStatus(permission);

                    if (permission === 'granted') {
                        const messagingInstance = await messaging();
                        if (!messagingInstance) {
                            console.error("Firebase Messaging not supported");
                            return;
                        }

                        const currentToken = await getToken(messagingInstance, {
                            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                        });

                        if (currentToken) {
                            console.log('FCM Token:', currentToken);
                            setToken(currentToken);
                            // TODO: Send this token to your backend to save it for the user
                        } else {
                            console.log('No registration token available. Request permission to generate one.');
                        }
                    }
                }
            } catch (error) {
                console.error('An error occurred while retrieving token:', error);
            }
        };

        retrieveToken();
    }, []);

    useEffect(() => {
        const setupListener = async () => {
            const messagingInstance = await messaging();
            if (!messagingInstance) return;

            const unsubscribe = onMessage(messagingInstance, (payload) => {
                console.log('Foreground push notification received:', payload);
                // Customize how you handle foreground notifications (e.g., toast, alert)
                // For now, we rely on the browser's default behavior or a custom UI component if needed.
                // Note: Firebase JS SDK doesn't show system notification by default in foreground.
                if (Notification.permission === 'granted') {
                    new Notification(payload.notification?.title || 'New Message', {
                        body: payload.notification?.body,
                        icon: '/icons/icon-192x192.png'
                    });
                }
            });

            return () => {
                unsubscribe(); // Unsubscribe when component unmounts
            };
        };

        setupListener();
    }, [token]); // Re-run if token behavior changes (though mostly independent)

    return { token, notificationPermissionStatus };
};

export default useFcmToken;
