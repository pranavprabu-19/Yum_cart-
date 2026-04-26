/**
 * Centralized price calculation utilities for checkout
 */

export interface CheckoutCalculationParams {
    subtotal: number
    isPremium: boolean
    hasFreeDelivery?: boolean
    packagingFee?: number
    loyaltyPointsValue?: number
    walletDeduction?: number
    discount?: number
}

export interface CheckoutCalculationResult {
    subtotal: number
    cgst: number
    sgst: number
    tax: number // Total tax (CGST + SGST)
    deliveryFee: number
    packagingFee: number
    loyaltyPointsValue: number
    walletDeduction: number
    discount: number
    total: number
}

const GST_RATE = 0.18 // 18% GST
const CGST_RATE = 0.09 // 9% CGST
const SGST_RATE = 0.09 // 9% SGST
const DEFAULT_DELIVERY_FEE = 40
const DEFAULT_PACKAGING_FEE = 10

/**
 * Calculate all checkout prices with proper GST breakdown
 */
export function calculateCheckoutPrices(params: CheckoutCalculationParams): CheckoutCalculationResult {
    const {
        subtotal,
        isPremium = false,
        hasFreeDelivery = false,
        packagingFee = DEFAULT_PACKAGING_FEE,
        loyaltyPointsValue = 0,
        walletDeduction = 0,
        discount = 0
    } = params

    // Calculate delivery fee (free for premium or if hasFreeDelivery is true)
    const deliveryFee = (isPremium || hasFreeDelivery) ? 0 : DEFAULT_DELIVERY_FEE

    // Calculate tax on subtotal (before discounts, delivery fee, or packaging)
    // Tax is calculated on the food items only
    const tax = subtotal * GST_RATE
    const cgst = subtotal * CGST_RATE
    const sgst = subtotal * SGST_RATE

    // Calculate total: subtotal + tax + delivery + packaging - discounts - wallet - loyalty
    const totalBeforeDiscounts = subtotal + tax + deliveryFee + packagingFee
    const total = Math.max(0, totalBeforeDiscounts - discount - walletDeduction - loyaltyPointsValue)

    return {
        subtotal,
        cgst,
        sgst,
        tax,
        deliveryFee,
        packagingFee,
        loyaltyPointsValue,
        walletDeduction,
        discount,
        total
    }
}

/**
 * Calculate loyalty points value based on points and subtotal
 */
export function calculateLoyaltyPointsValue(
    loyaltyPoints: number,
    subtotal: number,
    maxDiscountPercentage: number = 0.2 // Max 20% discount
): number {
    const pointsValue = loyaltyPoints * 0.1 // 1 point = 0.1 rupee
    const maxDiscount = subtotal * maxDiscountPercentage
    return Math.min(pointsValue, maxDiscount)
}

/**
 * Calculate wallet deduction (up to available balance or total amount)
 */
export function calculateWalletDeduction(
    walletBalance: number,
    totalAmount: number,
    loyaltyPointsValue: number = 0,
    discount: number = 0
): number {
    // Maximum deduction is the total after discounts and loyalty points
    const maxDeduction = Math.max(0, totalAmount - loyaltyPointsValue - discount)
    return Math.min(walletBalance, maxDeduction)
}
