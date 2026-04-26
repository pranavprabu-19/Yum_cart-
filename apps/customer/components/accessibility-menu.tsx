"use client"

import * as React from "react"
import { Check, Accessibility } from "lucide-react"
import { useAccessibility, AccessibilityMode } from "./accessibility-provider"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export default function AccessibilityMenu() {
    const { mode, setMode } = useAccessibility()
    const [open, setOpen] = React.useState(false)

    const modes: { id: AccessibilityMode; label: string; description: string }[] = [
        {
            id: "normal",
            label: "Normal",
            description: "Default color scheme"
        },
        {
            id: "high-contrast",
            label: "High Contrast",
            description: "Increased contrast and saturation"
        },
        {
            id: "protanopia",
            label: "Protanopia",
            description: "Red-blind mode (Red becomes dark/grey)"
        },
        {
            id: "deuteranopia",
            label: "Deuteranopia",
            description: "Green-blind mode (Green becomes beige)"
        },
        {
            id: "tritanopia",
            label: "Tritanopia",
            description: "Blue-blind mode (Blue becomes green/teal)"
        },
        {
            id: "achromatopsia",
            label: "Achromatopsia",
            description: "Monochromacy (Grayscale)"
        },
    ]

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative group">
                    <Accessibility className="h-5 w-5 text-gray-700 group-hover:text-orange-600 transition-colors" />
                    <span className="sr-only">Accessibility Settings</span>
                    {mode !== "normal" && (
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-orange-500 rounded-full" />
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 border-b">
                    <h4 className="font-medium leading-none">Accessibility Settings</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                        Choose a display mode to adjust colors.
                    </p>
                </div>
                <div className="p-2 grid gap-1 max-h-[400px] overflow-y-auto">
                    {modes.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => {
                                setMode(item.id)
                                // Optional: setOpen(false) if we want to close on select, but staying open allows easy preview
                            }}
                            className={cn(
                                "flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors",
                                mode === item.id
                                    ? "bg-orange-50 dark:bg-orange-950/20"
                                    : "hover:bg-muted"
                            )}
                        >
                            <div className="flex flex-col gap-0.5">
                                <span className={cn("text-sm font-medium", mode === item.id && "text-orange-700 dark:text-orange-400")}>
                                    {item.label}
                                </span>
                                <span className="text-xs text-muted-foreground">{item.description}</span>
                            </div>
                            {mode === item.id && <Check className="h-4 w-4 text-orange-600" />}
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}
