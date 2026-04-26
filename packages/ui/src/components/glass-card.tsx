import { cn } from "../lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "light" | "dark"
}

export function GlassCard({ className, children, variant = "light", ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                "backdrop-blur-md border shadow-lg rounded-xl transition-all duration-300",
                variant === "light"
                    ? "bg-white/10 border-white/20 hover:bg-white/20"
                    : "bg-black/10 border-white/10 hover:bg-black/20",
                className
            )}
            {...props}
        >
            {children}
        </div>
    )
}
