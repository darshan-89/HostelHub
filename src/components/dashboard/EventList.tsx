"use client"

import * as React from "react"
import { format, isSameDay, isFuture } from "date-fns"
import { EventListItem, type AcademicEvent } from "./EventListItem"
import { Separator } from "@/components/ui/separator"

// In a real application, this data would come from a real-time database like Firestore.
const MOCK_EVENTS: AcademicEvent[] = [
  {
    id: "1",
    title: "Linear Algebra Midterm",
    type: "exam",
    dateTime: new Date("2024-09-15T10:00:00"),
    location: { room: "Room 301", floor: "3rd Floor" },
  },
  {
    id: "2",
    title: "Google On-Campus Interview",
    type: "interview",
    dateTime: new Date("2024-09-15T14:30:00"),
    location: { room: "Career Center", floor: "5th Floor" },
  },
  {
    id: "3",
    title: "Project Phoenix Team Sync",
    type: "internal",
    dateTime: new Date("2024-09-15T16:00:00"),
    location: { room: "Collaboration Hub", floor: "5th Floor" },
  },
  {
    id: "4",
    title: "Data Structures Final",
    type: "exam",
    dateTime: new Date("2024-09-16T13:00:00"),
    location: { room: "Room 204", floor: "2nd Floor" },
  },
  {
    id: "5",
    title: "CS Department Town Hall",
    type: "internal",
    dateTime: new Date("2024-09-16T18:00:00"),
    location: { room: "Auditorium", floor: "1st Floor" },
  },
    {
    id: "6",
    title: "Startup Career Fair",
    type: "interview",
    dateTime: new Date("2024-09-17T11:00:00"),
    location: { room: "Main Hall", floor: "1st Floor" },
  },
];

export function EventList() {
  const [events, setEvents] = React.useState<AcademicEvent[]>([])
  const currentUserFloor = "5th Floor" // This would be fetched for the logged-in user

  React.useEffect(() => {
    // Simulate fetching real-time data
    const sortedEvents = MOCK_EVENTS
      .filter(event => isFuture(event.dateTime) || isSameDay(event.dateTime, new Date()))
      .sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime())
    setEvents(sortedEvents)
  }, [])

  const groupedEvents = events.reduce((acc, event) => {
    const dateKey = format(event.dateTime, "yyyy-MM-dd")
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(event)
    return acc
  }, {} as Record<string, AcademicEvent[]>)

  if (events.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border border-dashed">
        <p className="text-muted-foreground">No upcoming events.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedEvents).map(([date, dayEvents], index) => (
        <div key={date}>
          <h2 className="text-lg font-semibold mb-3">{format(new Date(date), "EEEE, MMMM d")}</h2>
          <div className="flex flex-col gap-3">
            {dayEvents.map((event) => (
                <EventListItem key={event.id} event={event} isUserFloor={event.location.floor === currentUserFloor} />
            ))}
          </div>
          {index < Object.keys(groupedEvents).length - 1 && <Separator className="my-6" />}
        </div>
      ))}
    </div>
  )
}
