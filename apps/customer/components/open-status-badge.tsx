import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"

export default function OpenStatusBadge({ openTime, closeTime }: { openTime?: string, closeTime?: string }) {
    // Simple logic for now, assuming string format "HH:mm"
    // In real app, would parse time
    const isOpen = true

    return (
        <Badge variant={isOpen ? "secondary" : "destructive"} className="gap-1">
            <Clock className="h-3 w-3" />
            {isOpen ? "Open Now" : "Closed"}
            {closeTime && <span className="text-gray-400 ml-1 font-normal">• Closes {closeTime}</span>}
        </Badge>
    )
}
