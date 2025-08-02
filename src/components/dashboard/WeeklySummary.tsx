"use client"

import * as React from "react"
import { Sparkles, Bot } from "lucide-react"
import { summarizeReminders } from "@/ai/flows/summarize-reminders-flow"
import type { WeeklySummaryData } from "@/ai/schemas/summary-schemas"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { collection, onSnapshot, query, where, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { subDays } from "date-fns"

export function WeeklySummary() {
  const [summary, setSummary] = React.useState<WeeklySummaryData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const generateSummary = async (reminders: any[], events: any[]) => {
      setLoading(true);
      setError(null);
      try {
        const result = await summarizeReminders({ reminders, events });
        setSummary(result);
      } catch (e) {
        console.error("Error generating summary:", e);
        setError("Failed to generate summary. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    
    const sevenDaysAgo = subDays(new Date(), 7);
    const remindersQuery = query(
      collection(db, "reminders"),
      where("createdAt", ">=", Timestamp.fromDate(sevenDaysAgo))
    );
    const eventsQuery = query(
      collection(db, "events"),
      where("dateTime", ">=", Timestamp.fromDate(sevenDaysAgo))
    );

    const unsubReminders = onSnapshot(remindersQuery, (remindersSnapshot) => {
        const unsubEvents = onSnapshot(eventsQuery, (eventsSnapshot) => {
            const fetchedReminders = remindersSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            const fetchedEvents = eventsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            generateSummary(fetchedReminders, fetchedEvents);
        });
        return () => unsubEvents();
    }, (err) => {
        console.error("Error fetching reminders:", err);
        setError("Failed to load reminder data.");
        setLoading(false);
    });

    return () => unsubReminders();
  }, []);

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Sparkles className="h-6 w-6 text-primary" />
                    <CardTitle>AI Analyzing Week...</CardTitle>
                </div>
                <CardDescription>
                    The AI is currently processing the events and reminders from the last 7 days.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-5 w-1/5" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            </CardContent>
        </Card>
    )
  }

  if (error) {
    return (
        <Card className="border-destructive/50">
            <CardHeader>
                <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error}</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
            <div className="flex items-center gap-3">
                <Bot className="h-6 w-6 text-primary" />
                <CardTitle className="text-primary">Weekly Activity Analysis</CardTitle>
            </div>
             <CardDescription>
                An AI-generated analysis of all reminders and events from the past 7 days.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 prose prose-sm dark:prose-invert max-w-none">
            <div>
                <h3 className="font-semibold">Overall Summary</h3>
                <p>{summary?.overall_summary}</p>
            </div>
             <div>
                <h3 className="font-semibold">Key Observations & Correlations</h3>
                <p>{summary?.key_observations}</p>
            </div>
             <div>
                <h3 className="font-semibold">Actionable Insights</h3>
                <p>{summary?.actionable_insights}</p>
            </div>
        </CardContent>
    </Card>
  )
}
