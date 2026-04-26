import * as React from "react"
import { cn } from "../lib/utils"

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string
    description?: string
    action?: React.ReactNode
}

export function SectionHeader({
    title,
    description,
    action,
    className,
    ...props
}: SectionHeaderProps) {
    return (
        <div className={cn("flex items-start justify-between gap-3", className)} {...props}>
            <div>
                <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                )}
            </div>
            {action ? <div className="shrink-0">{action}</div> : null}
        </div>
    )
}
