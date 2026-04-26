import * as React from "react"
import { AlertCircle, CheckCircle2, Info } from "lucide-react"
import { cn } from "../lib/utils"

type FeedbackVariant = "info" | "success" | "error"

const variantStyles: Record<FeedbackVariant, string> = {
    info: "border-blue-500/20 bg-blue-500/10 text-blue-200",
    success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-200",
    error: "border-red-500/20 bg-red-500/10 text-red-200",
}

const iconMap: Record<FeedbackVariant, React.ComponentType<{ className?: string }>> = {
    info: Info,
    success: CheckCircle2,
    error: AlertCircle,
}

export interface FeedbackBannerProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: FeedbackVariant
    title?: string
    message: string
}

export function FeedbackBanner({
    variant = "info",
    title,
    message,
    className,
    ...props
}: FeedbackBannerProps) {
    const Icon = iconMap[variant]

    return (
        <div
            className={cn(
                "rounded-xl border px-4 py-3 text-sm",
                "flex items-start gap-2.5",
                variantStyles[variant],
                className
            )}
            role={variant === "error" ? "alert" : "status"}
            {...props}
        >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
                {title && <p className="font-semibold leading-tight">{title}</p>}
                <p className={cn("leading-tight", title && "mt-0.5")}>{message}</p>
            </div>
        </div>
    )
}
