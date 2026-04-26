"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

export type AccessibilityMode =
    | "normal"
    | "protanopia"
    | "deuteranopia"
    | "tritanopia"
    | "achromatopsia"
    | "high-contrast"

interface AccessibilityContextType {
    mode: AccessibilityMode
    setMode: (mode: AccessibilityMode) => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
    const [mode, setMode] = useState<AccessibilityMode>("normal")
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const savedMode = localStorage.getItem("accessibility-mode") as AccessibilityMode | null
        if (savedMode) {
            setMode(savedMode)
        }
    }, [])

    useEffect(() => {
        if (!mounted) return
        localStorage.setItem("accessibility-mode", mode)

        // Apply filter to body
        // We remove all filter classes first
        document.body.classList.remove(
            "accessibility-protanopia",
            "accessibility-deuteranopia",
            "accessibility-tritanopia",
            "accessibility-achromatopsia",
            "accessibility-high-contrast"
        )

        if (mode !== "normal") {
            document.body.classList.add(`accessibility-${mode}`)
        }
    }, [mode, mounted])

    return (
        <AccessibilityContext.Provider value={{ mode, setMode }}>
            {/* SVG Filters Definition */}
            <svg
                className="absolute w-0 h-0 overflow-hidden pointer-events-none"
                aria-hidden="true"
                style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
            >
                <defs>
                    {/* Protanopia (Red-Blind) - Shift reds towards yellow/blue */}
                    <filter id="protanopia-filter">
                        <feColorMatrix
                            type="matrix"
                            values="0.567, 0.433, 0, 0, 0
                        0.558, 0.442, 0, 0, 0
                        0, 0.242, 0.758, 0, 0
                        0, 0, 0, 1, 0"
                        />
                    </filter>

                    {/* Deuteranopia (Green-Blind) - Similar to Protanopia but for green deficiencies */}
                    <filter id="deuteranopia-filter">
                        <feColorMatrix
                            type="matrix"
                            values="0.625, 0.375, 0, 0, 0
                        0.7, 0.3, 0, 0, 0
                        0, 0.3, 0.7, 0, 0
                        0, 0, 0, 1, 0"
                        />
                    </filter>

                    {/* Tritanopia (Blue-Blind) - Shift blues towards red/cyan */}
                    <filter id="tritanopia-filter">
                        <feColorMatrix
                            type="matrix"
                            values="0.95, 0.05, 0, 0, 0
                        0, 0.433, 0.567, 0, 0
                        0, 0.475, 0.525, 0, 0
                        0, 0, 0, 1, 0"
                        />
                    </filter>

                    {/* Achromatopsia (Monochromacy) - Grayscale */}
                    <filter id="achromatopsia-filter">
                        <feColorMatrix
                            type="matrix"
                            values="0.213, 0.715, 0.072, 0, 0
                        0.213, 0.715, 0.072, 0, 0
                        0.213, 0.715, 0.072, 0, 0
                        0, 0, 0, 1, 0"
                        />
                    </filter>
                </defs>
            </svg>
            {children}
        </AccessibilityContext.Provider>
    )
}

export function useAccessibility() {
    const context = useContext(AccessibilityContext)
    if (context === undefined) {
        throw new Error("useAccessibility must be used within a AccessibilityProvider")
    }
    return context
}
