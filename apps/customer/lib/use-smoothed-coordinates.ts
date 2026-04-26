"use client"

import { useEffect, useRef, useState } from "react"

export interface Coordinates {
    lat: number
    lng: number
}

interface SmoothingOptions {
    durationMs?: number
    maxJumpMeters?: number
}

function toRadians(value: number) {
    return (value * Math.PI) / 180
}

function haversineDistanceMeters(from: Coordinates, to: Coordinates) {
    const earthRadius = 6371000
    const dLat = toRadians(to.lat - from.lat)
    const dLng = toRadians(to.lng - from.lng)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(from.lat)) *
            Math.cos(toRadians(to.lat)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return earthRadius * c
}

export function useSmoothedCoordinates(
    target: Coordinates | null | undefined,
    options: SmoothingOptions = {}
) {
    const durationMs = options.durationMs ?? 1200
    const maxJumpMeters = options.maxJumpMeters ?? 350
    const [position, setPosition] = useState<Coordinates | null>(target ?? null)

    const frameRef = useRef<number | null>(null)
    const lastPositionRef = useRef<Coordinates | null>(target ?? null)

    useEffect(() => {
        if (!target) {
            const clearFrame = requestAnimationFrame(() => {
                setPosition(null)
            })
            lastPositionRef.current = null
            return () => cancelAnimationFrame(clearFrame)
        }

        const from = lastPositionRef.current
        if (!from) {
            const initFrame = requestAnimationFrame(() => {
                setPosition(target)
            })
            lastPositionRef.current = target
            return () => cancelAnimationFrame(initFrame)
        }

        const jumpDistance = haversineDistanceMeters(from, target)
        if (jumpDistance > maxJumpMeters) {
            const snapFrame = requestAnimationFrame(() => {
                setPosition(target)
            })
            lastPositionRef.current = target
            return () => cancelAnimationFrame(snapFrame)
        }

        const startTime = performance.now()
        const fromSnapshot = { ...from }

        const animate = (time: number) => {
            const elapsed = time - startTime
            const progress = Math.min(1, elapsed / durationMs)

            const nextPosition: Coordinates = {
                lat: fromSnapshot.lat + (target.lat - fromSnapshot.lat) * progress,
                lng: fromSnapshot.lng + (target.lng - fromSnapshot.lng) * progress,
            }

            setPosition(nextPosition)
            lastPositionRef.current = nextPosition

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate)
            } else {
                lastPositionRef.current = target
            }
        }

        if (frameRef.current) {
            cancelAnimationFrame(frameRef.current)
        }
        frameRef.current = requestAnimationFrame(animate)

        return () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current)
            }
        }
    }, [durationMs, maxJumpMeters, target])

    return position
}
