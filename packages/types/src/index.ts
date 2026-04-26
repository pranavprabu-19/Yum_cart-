// Shared TypeScript types and interfaces
// Export common types used across all apps

export type UserRole = "USER" | "ADMIN" | "RESTAURANT_ADMIN" | "RIDER"

export type OrderStatus = 
    | "PENDING" 
    | "CONFIRMED" 
    | "PREPARING" 
    | "READY" 
    | "PICKED_UP" 
    | "OUT_FOR_DELIVERY" 
    | "DELIVERED" 
    | "CANCELLED" 
    | "COMPLETED"

export type PaymentMethod = "COD" | "UPI" | "CARD" | "WALLET"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

// Add more shared types as needed
