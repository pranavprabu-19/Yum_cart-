"use client";

import useFcmToken from "@/hooks/use-fcm-token";
import { useEffect } from "react";

const FcmTokenComp = () => {
    const { token, notificationPermissionStatus } = useFcmToken();

    useEffect(() => {
        if (token) {
            console.log("FCM Token is available and ready.");
        }
    }, [token]);

    return null; // This component doesn't render anything visible
};

export default FcmTokenComp;
