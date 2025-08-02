"use client"

import * as React from "react"
import { collection, onSnapshot, query, orderBy, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { ReminderListItem, type Reminder } from "./ReminderListItem"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BellRing } from "lucide-react"

export function ReminderList() {
  const [reminders, setReminders] = React.useState<Reminder[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const q = query(collection(db, "reminders"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedReminders: Reminder[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data({ serverTimestamps: "estimate" });
        // Firestore's serverTimestamps: "estimate" gives an estimated date before server confirmation.
        // We'll always have a date object, so the previous check is no longer needed.
        fetchedReminders.push({
            id: doc.id,
            ...data,
            createdAt: (data.createdAt as Timestamp).toDate(),
        } as Reminder);
      });
      
      setReminders(fetchedReminders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);


  if (loading) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <BellRing className="h-6 w-6" />
                    <CardTitle>Recent Reminders</CardTitle>
                </div>
                <CardDescription>
                    Latest anonymous reminders sent to floors.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
            </CardContent>
        </Card>
    )
  }

  return (
    <Card>
        <CardHeader>
            <div className="flex items-center gap-3">
                <BellRing className="h-6 w-6" />
                <CardTitle>Recent Reminders</CardTitle>
            </div>
            <CardDescription>
                Latest anonymous reminders sent to floors.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
        {reminders.length === 0 ? (
            <div className="flex h-20 items-center justify-center rounded-lg border border-dashed">
                <p className="text-muted-foreground text-sm">No reminders sent yet.</p>
            </div>
        ) : (
            reminders.map((reminder) => (
                <ReminderListItem key={reminder.id} reminder={reminder} />
            ))
        )}
        </CardContent>
    </Card>
  )
}
