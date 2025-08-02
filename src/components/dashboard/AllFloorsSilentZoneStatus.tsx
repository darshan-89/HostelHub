"use client"

import * as React from "react"
import { collection, onSnapshot, query, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { addHours, isSameDay, isWithinInterval, startOfDay } from "date-fns"
import { AlertCircle, Annoyed, Building, Smile, PartyPopper } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type AlertStatus = "red" | "yellow" | "blue" | "green";

type FloorEventInfo = {
    status: AlertStatus;
    title: string;
    description: string;
    icon: React.ElementType;
};

const statusConfig: Record<AlertStatus, { icon: React.ElementType; title: string; baseDescription: string; colorClasses: string; }> = {
    red: {
        icon: Annoyed,
        title: "Critical: Exam Period",
        baseDescription: "An exam is scheduled on this floor within 24 hours.",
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
};

const ALL_FLOORS = ["1st Floor", "2nd Floor", "3rd Floor", "4th Floor", "5th Floor", "6th Floor"];

function getFloorStatus(floorEvents: any[]): FloorEventInfo {
    const now = new Date();
    const today = startOfDay(now);
    const next24Hours = addHours(now, 24);

    let highestPriorityEvent: { type: AlertStatus, title: string } | null = null;

    for (const event of floorEvents) {
        const eventDate = (event.dateTime as Timestamp).toDate();
        let currentEventType: AlertStatus | null = null;

        if (event.type === 'exam' && isWithinInterval(eventDate, { start: now, end: next24Hours })) {
            currentEventType = "red";
        } else if (isSameDay(eventDate, today)) {
             if (event.type === 'interview') {
                currentEventType = 'yellow';
            } else if (event.type === 'internal') {
                currentEventType = 'blue';
            }
        }
        
        if (currentEventType) {
            const priorityOrder = { red: 3, yellow: 2, blue: 1, green: 0 };
            if (!highestPriorityEvent || priorityOrder[currentEventType] > priorityOrder[highestPriorityEvent.type]) {
                highestPriorityEvent = { type: currentEventType, title: event.title };
            }
        }
    }

    const status = highestPriorityEvent?.type || "green";
    const config = statusConfig[status];
    
    return {
        status,
        icon: config.icon,
        title: config.title,
        description: highestPriorityEvent?.title ? `Event: "${highestPriorityEvent.title}"` : config.baseDescription,
    };
}


export function AllFloorsSilentZoneStatus() {
  const [floorStatuses, setFloorStatuses] = React.useState<Record<string, FloorEventInfo>>({})
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const q = query(collection(db, "events"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const eventsByFloor: Record<string, any[]> = ALL_FLOORS.reduce((acc, floor) => ({ ...acc, [floor.toLowerCase()]: [] }), {});

        snapshot.docs.forEach(doc => {
            const event = doc.data();
            const floor = event.location?.floor?.toLowerCase();
            if (floor && eventsByFloor[floor]) {
                eventsByFloor[floor].push(event);
            }
        });

        const statuses: Record<string, FloorEventInfo> = {};
        ALL_FLOORS.forEach(floor => {
            statuses[floor] = getFloorStatus(eventsByFloor[floor.toLowerCase()]);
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
        {ALL_FLOORS.map((floor) => {
            const floorStatus = floorStatuses[floor];
            if (!floorStatus) return null; // Should not happen, but good practice
            const { status, title, description, icon: Icon } = floorStatus;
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
