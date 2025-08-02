"use client"

import * as React from "react"
import { collection, onSnapshot, query, where, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { addHours, isSameDay, isWithinInterval } from "date-fns"
import { AlertCircle, Annoyed, Smile } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type AlertStatus = "red" | "yellow" | "green"

const statusConfig = {
    red: {
        icon: Annoyed,
        title: "Critical: Exam Period",
        description: "An exam is scheduled within 24 hours on this floor. Please maintain absolute silence.",
        colorClasses: "bg-red-100 border-red-200 text-red-900 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200"
    },
    yellow: {
        icon: AlertCircle,
        title: "Warning: Interview in Progress",
        description: "An interview is scheduled for today. Please be quiet and considerate.",
        colorClasses: "bg-yellow-100 border-yellow-200 text-yellow-900 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-200"
    },
    green: {
        icon: Smile,
        title: "All Clear",
        description: "There are no exams or interviews scheduled for this floor today. You can relax!",
        colorClasses: "bg-green-100 border-green-200 text-green-900 dark:bg-green-900/30 dark:border-green-800 dark:text-green-200"
    }
}

export function SilentZoneAlert() {
  const [alertStatus, setAlertStatus] = React.useState<AlertStatus>("green")
  const [loading, setLoading] = React.useState(true)
  const currentUserFloor = "5th Floor" // This would be fetched for the logged-in user

  React.useEffect(() => {
    const q = query(
        collection(db, "events"), 
        where("location.floor", "==", currentUserFloor)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const now = new Date();
        const next24Hours = addHours(now, 24);
        let currentStatus: AlertStatus = "green";

        let hasUpcomingInterview = false;

        for (const doc of snapshot.docs) {
            const event = doc.data();
            const eventDate = (event.dateTime as Timestamp).toDate();

            if (event.type === 'exam' && isWithinInterval(eventDate, { start: now, end: next24Hours })) {
                currentStatus = "red";
                break; // Red is the highest priority
            }

            if (event.type === 'interview' && isSameDay(eventDate, now)) {
                hasUpcomingInterview = true;
            }
        }
        
        if (currentStatus !== 'red' && hasUpcomingInterview) {
            currentStatus = 'yellow';
        }

        setAlertStatus(currentStatus);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUserFloor]);

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-3/4 mt-2" />
            </CardContent>
        </Card>
    )
  }

  const { icon: Icon, title, description, colorClasses } = statusConfig[alertStatus];

  return (
    <Card className={cn("transition-colors", colorClasses)}>
      <CardHeader>
        <div className="flex items-center gap-3">
            <Icon className="h-6 w-6" />
            <CardTitle className="text-lg">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm">{description}</p>
      </CardContent>
    </Card>
  )
}
