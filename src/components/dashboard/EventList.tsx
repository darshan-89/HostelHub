"use client"

import * as React from "react"
import { format, isSameDay, isFuture } from "date-fns"
import { collection, onSnapshot, query, orderBy, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { EventListItem, type AcademicEvent } from "./EventListItem"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export function EventList() {
  const [events, setEvents] = React.useState<AcademicEvent[]>([])
  const [loading, setLoading] = React.useState(true)
  const currentUserFloor = "5th Floor" // This would be fetched for the logged-in user

  React.useEffect(() => {
    const q = query(collection(db, "events"), orderBy("dateTime", "asc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedEvents: AcademicEvent[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetchedEvents.push({
          id: doc.id,
          ...data,
          // Convert Firestore Timestamp to JS Date
          dateTime: (data.dateTime as Timestamp).toDate(),
        } as AcademicEvent);
      });

      const filteredEvents = fetchedEvents
        .filter(event => isFuture(event.dateTime) || isSameDay(event.dateTime, new Date()));
      
      setEvents(filteredEvents);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const groupedEvents = events.reduce((acc, event) => {
    const dateKey = format(event.dateTime, "yyyy-MM-dd")
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(event)
    return acc
  }, {} as Record<string, AcademicEvent[]>)

  if (loading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
        </div>
    )
  }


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
