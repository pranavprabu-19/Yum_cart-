"use client"

import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"

interface GlassCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode
    className?: string
    gradient?: boolean
}

export function GlassCard({ children, className, gradient = false, ...props }: GlassCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={cn(
                "glass-card rounded-2xl p-6",
                gradient && "bg-gradient-to-br from-white/80 to-white/40 dark:from-white/10 dark:to-white/5",
                className
            )}
            {...props}
        >
            {children}
        </motion.div>
    )
}
