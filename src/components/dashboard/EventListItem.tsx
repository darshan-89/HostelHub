"use client"

import { format } from "date-fns"
import { Building, Calendar, Clock, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type AcademicEvent = {
  id: string
  title: string
  type: "exam" | "interview" | "internal"
  dateTime: Date
  location: {
    room: string
    floor: string
  }
}

interface EventListItemProps {
  event: AcademicEvent
  isUserFloor: boolean
}

const eventTypeColors = {
  exam: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  interview: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  internal: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
}

export function EventListItem({ event, isUserFloor }: EventListItemProps) {
  return (
    <Card className={cn(
        "transition-all", 
        isUserFloor && "border-primary/50 bg-primary/5 shadow-sm"
    )}>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <Badge variant="outline" className={cn("font-semibold", eventTypeColors[event.type])}>
                {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
             </Badge>
             <h3 className="font-semibold text-lg">{event.title}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>{format(event.dateTime, "MMMM d, yyyy")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span>{format(event.dateTime, "h:mm a")}</span>
            </div>
          </div>
        </div>
        <div className="text-sm md:text-right">
            <div className="flex items-center gap-1.5 font-medium">
                <MapPin className="h-4 w-4" />
                <span>{event.location.room}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
                <Building className="h-4 w-4" />
                <span>{event.location.floor}</span>
            </div>
        </div>
      </CardContent>
    </Card>
  )
}
