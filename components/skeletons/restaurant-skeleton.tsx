"use client"

import { Skeleton } from "@/components/ui/skeleton"

export function RestaurantCardSkeleton() {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
            {/* Image */}
            <Skeleton className="h-40 w-full" />
            
            {/* Content */}
            <div className="p-4 space-y-3">
                {/* Title & Rating */}
                <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-12 rounded-full" />
                </div>
                
                {/* Info Row */}
                <div className="flex items-center gap-4">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-14" />
                </div>
                
                {/* Tags */}
                <div className="flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>
            </div>
        </div>
    )
}

export function RestaurantGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: count }).map((_, i) => (
                <RestaurantCardSkeleton key={i} />
            ))}
        </div>
    )
}

export function RestaurantDetailSkeleton() {
    return (
        <div className="space-y-6">
            {/* Hero Image */}
            <Skeleton className="h-64 w-full rounded-2xl" />
            
            {/* Header */}
            <div className="space-y-4">
                <Skeleton className="h-8 w-2/3" />
                <div className="flex items-center gap-4">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </div>
            
            {/* Menu Categories */}
            <div className="flex gap-3 overflow-hidden">
                {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-24 rounded-full flex-shrink-0" />
                ))}
            </div>
            
            {/* Menu Items */}
            <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <MenuItemSkeleton key={i} />
                ))}
            </div>
        </div>
    )
}

export function MenuItemSkeleton() {
    return (
        <div className="flex gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
            <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-5 w-3/4" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-9 w-24 rounded-lg" />
                </div>
            </div>
            <Skeleton className="h-24 w-24 rounded-lg flex-shrink-0" />
        </div>
    )
}
