# Push Notification Implementation Plan (Firebase FCM)

This document outlines the steps to integrate Firebase Cloud Messaging (FCM) for real-time web push notifications.

## Prerequisites
- A Firebase project (https://console.firebase.google.com/)
- `firebaseConfig` keys (ApiKey, AuthDomain, ProjectId, etc.)
- VAPID Key (Voluntary Application Server Identification) for Web Push

## Architecture

1.  **Service Worker (`public/firebase-messaging-sw.js`)**:
    -   Runs in the background even when the tab is closed.
    -   Receives incoming messages from FCM.
    -   Displays the system notification.

2.  **Client-Side Logic (`lib/firebase.ts` & `hooks/use-fcm.ts`)**:
    -   Initializes Firebase App.
    -   Requests user permission (`Notification.requestPermission()`).
    -   Retrieves the FCM Token (unique device ID).
    -   Listens for foreground messages.

3.  **UI Integration**:
    -   Add a `NotificationPermissionRequest` component to ask users to enable notifications.

## Step-by-Step Implementation

### Step 1: Install Dependencies
-   `npm install firebase`

### Step 2: Create Firebase Configuration
-   Create `lib/firebase.ts` to initialize the app.
-   **Note**: We will use environment variables for keys to keep them secure.

### Step 3: Create Service Worker
-   Create `public/firebase-messaging-sw.js`.
-   This file is special; it must reside in `public/` to have the correct scope.

### Step 4: Create Hook
-   Create `components/providers/fcm-provider.tsx` or a hook to manage the token and permission state.

### Step 5: Update Manifest
-   Ensure `gcm_sender_id` is in `manifest.json` (usually "103953800507" for Firebase).

## User Action Required
You will need to provide the credentials from your Firebase Console > Project Settings.

1.  **apiKey**
2.  **projectId**
3.  **messagingSenderId**
4.  **appId**
5.  **VAPID Key** (from Cloud Messaging tab)
