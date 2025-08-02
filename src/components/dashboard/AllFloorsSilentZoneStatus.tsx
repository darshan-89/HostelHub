"use client"

import * as React from "react"
import { collection, onSnapshot, query, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { addHours, isSameDay, isWithinInterval, startOfDay } from "date-fns"
import { AlertCircle, Annoyed, Building, Smile, PartyPopper } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type AlertStatus = "red" | "yellow" | "green" | "blue"

type FloorStatus = {
    floor: string;
    status: AlertStatus;
    description: string;
    title: string;
    icon: React.ElementType;
}

const statusConfig = {
    red: {
        icon: Annoyed,
        title: "Critical: Exam Period",
        baseDescription: "An exam is scheduled within 24 hours on this floor.",
        colorClasses: "bg-red-100 border-red-200 text-red-900 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200"
    },
    yellow: {
        icon: AlertCircle,
        title: "Warning: Interview",
        baseDescription: "An interview is scheduled for today on this floor.",
        colorClasses: "bg-yellow-100 border-yellow-200 text-yellow-900 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-200"
    },
    blue: {
        icon: PartyPopper,
        title: "Notice: Internal Event",
        baseDescription: "An internal event is happening today.",
        colorClasses: "bg-blue-100 border-blue-200 text-blue-900 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-200"
    },
    green: {
        icon: Smile,
        title: "All Clear",
        baseDescription: "No major events scheduled for this floor today.",
        colorClasses: "bg-green-100 border-green-200 text-green-900 dark:bg-green-900/30 dark:border-green-800 dark:text-green-200"
    }
}

const ALL_FLOORS = ["1st Floor", "2nd Floor", "3rd Floor", "4th Floor", "5th Floor", "6th Floor"];

export function AllFloorsSilentZoneStatus() {
  const [floorStatuses, setFloorStatuses] = React.useState<FloorStatus[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const q = query(collection(db, "events"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const now = new Date();
        const today = startOfDay(now);
        const next24Hours = addHours(now, 24);
        
        const eventsByFloor: Record<string, any[]> = {};
        snapshot.docs.forEach(doc => {
            const event = doc.data();
            const floor = event.location?.floor;
            if (floor) {
                if (!eventsByFloor[floor]) {
                    eventsByFloor[floor] = [];
                }
                eventsByFloor[floor].push(event);
            }
        });

        const statuses = ALL_FLOORS.map(floor => {
            const floorEvents = eventsByFloor[floor] || [];
            let currentStatus: AlertStatus = "green";
            let eventTitle = "";

            let hasUpcomingInterview = false;
            let hasInternalEvent = false;

            for (const event of floorEvents) {
                const eventDate = (event.dateTime as Timestamp).toDate();

                if (event.type === 'exam' && isWithinInterval(eventDate, { start: now, end: next24Hours })) {
                    currentStatus = "red";
                    eventTitle = event.title;
                    break; 
                }

                if (isSameDay(eventDate, today)) {
                    if (event.type === 'interview') {
                        hasUpcomingInterview = true;
                        eventTitle = event.title;
                    }
                    if (event.type === 'internal') {
                        hasInternalEvent = true;
                         if (!hasUpcomingInterview) { 
                            eventTitle = event.title;
                        }
                    }
                }
            }
            
            if (currentStatus !== 'red') {
                if (hasUpcomingInterview) {
                    currentStatus = 'yellow';
                } else if (hasInternalEvent) {
                    currentStatus = 'blue';
                }
            }

            const config = statusConfig[currentStatus];
            
            return { 
                floor, 
                status: currentStatus,
                title: config.title,
                description: eventTitle ? `Today: "${eventTitle}"` : config.baseDescription,
                icon: config.icon
            };
        });

        setFloorStatuses(statuses);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ALL_FLOORS.map(floor => (
                 <Card key={floor}>
                    <CardHeader>
                        <Skeleton className="h-6 w-32" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-4 w-4/5" />
                        <Skeleton className="h-4 w-3/5 mt-2" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {floorStatuses.map(({ floor, status, title, description, icon: Icon }) => {
            const { colorClasses } = statusConfig[status];
            return (
                <Card key={floor} className={cn("transition-colors", colorClasses)}>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <Building className="h-6 w-6" />
                            <CardTitle className="text-lg">{floor}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <h4 className="font-semibold flex items-center gap-2">
                           <Icon className="h-5 w-5" /> 
                           <span>{title}</span>
                        </h4>
                        <p className="text-sm text-foreground/80">{description}</p>
                    </CardContent>
                </Card>
            )
        })}
    </div>
  )
}
