"use client"

import { formatDistanceToNow } from "date-fns"
import { Building, MessageSquareText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export type Reminder = {
  id: string
  floor: string
  message: string
  createdAt: Date
}

interface ReminderListItemProps {
  reminder: Reminder
}

export function ReminderListItem({ reminder }: ReminderListItemProps) {
  return (
    <Card>
      <CardContent className="p-4 space-y-2">
        <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm font-medium">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span>To: {reminder.floor}</span>
            </div>
            <div className="text-xs text-muted-foreground">
                {formatDistanceToNow(reminder.createdAt, { addSuffix: true })}
            </div>
        </div>
        <div className="flex items-start gap-3 text-sm">
            <MessageSquareText className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <p className="text-foreground/90">{reminder.message}</p>
        </div>
      </CardContent>
    </Card>
  )
}
