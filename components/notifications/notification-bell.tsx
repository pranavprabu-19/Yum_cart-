"use client"

import { useState, useEffect } from "react"
import { Bell } from "lucide-react"
import { getUnreadNotifications } from "@/actions/notifications"
import NotificationDropdown from "./notification-dropdown"

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0)
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    loadUnreadCount()
    const interval = setInterval(loadUnreadCount, 30000) // Poll every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const loadUnreadCount = async () => {
    try {
      const result = await getUnreadNotifications()
      if (result && typeof result.count === 'number') {
        setUnreadCount(result.count)
      } else {
        setUnreadCount(0)
      }
    } catch (error) {
      console.error("Error loading unread notifications:", error)
      setUnreadCount(0)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-6 w-6 text-gray-700" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {showDropdown && (
        <NotificationDropdown
          onClose={() => setShowDropdown(false)}
          onNotificationRead={loadUnreadCount}
        />
      )}
    </div>
  )
}
