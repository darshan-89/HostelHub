"use client";

import React, { useState, useEffect } from "react";
import { summarizeReminders, type SummarizeRemindersOutput } from "@/ai/flows/summarizeRemindersFlow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Lightbulb, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function SummaryPage() {
    const [summaryData, setSummaryData] = useState<SummarizeRemindersOutput | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const generateSummary = async () => {
        if (isGenerating) return;
        setIsGenerating(true);
        setError(null);
        try {
            const data = await summarizeReminders({});
            setSummaryData(data);
        } catch (err) {
            console.error(err);
            setError("Failed to generate summary. The AI model might be busy, please try again in a moment.");
        } finally {
            setIsGenerating(false);
            setLoading(false); // Initial load is done
        }
    };
    
    useEffect(() => {
        // Initial fetch
        generateSummary();

        // Set up real-time listeners for both collections
        const remindersQuery = query(collection(db, "reminders"));
        const eventsQuery = query(collection(db, "events"));

        const unsubscribeReminders = onSnapshot(remindersQuery, () => {
            console.log("New reminder detected, regenerating summary...");
            generateSummary();
        }, (err) => {
            console.error("Error listening to reminders:", err);
            setError("Could not connect to the reminders service.");
        });

        const unsubscribeEvents = onSnapshot(eventsQuery, () => {
            console.log("New event detected, regenerating summary...");
            generateSummary();
        }, (err) => {
            console.error("Error listening to events:", err);
            setError("Could not connect to the events service.");
        });


        // Cleanup subscriptions on unmount
        return () => {
            unsubscribeReminders();
            unsubscribeEvents();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const renderLoadingState = () => (
        <Card className="lg:col-span-2">
            <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-full max-w-lg" />
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-20 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-6 w-2/5" />
                </div>
            </CardContent>
            <CardFooter>
                 <Skeleton className="h-6 w-40" />
            </CardFooter>
        </Card>
    );

    const renderErrorState = () => (
        <Card className="lg:col-span-2">
             <CardHeader>
                <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error}</p>
            </CardContent>
            <CardFooter>
                <Button onClick={generateSummary} disabled={isGenerating}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                </Button>
            </CardFooter>
        </Card>
    );
    
    const renderContent = () => {
        if (!summaryData) return null;

        return (
            <div className="grid gap-8 lg:grid-cols-3">
                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <FileText className="h-6 w-6" />
                            <CardTitle>Weekly Activity Summary</CardTitle>
                        </div>
                        <CardDescription>
                            An AI-generated analysis of all reminders and events from the past 7 days.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Overall Summary</h3>
                            <p className="text-muted-foreground whitespace-pre-wrap">{summaryData.summary}</p>
                        </div>
                        {summaryData.keyThemes.length > 0 && (
                             <div>
                                <h3 className="font-semibold mb-2">Key Themes</h3>
                                <div className="flex flex-wrap gap-2">
                                    {summaryData.keyThemes.map((theme, index) => (
                                        <div key={index} className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                                            <Lightbulb className="h-4 w-4" />
                                            <span>{theme}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="flex-wrap gap-x-4 gap-y-2 justify-between items-center">
                        <Button onClick={generateSummary} disabled={isGenerating}>
                           <RefreshCw className={`mr-2 h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
                            {isGenerating ? "Regenerating..." : "Refresh Summary"}
                        </Button>
                         <p className="text-sm text-muted-foreground">
                            Last updated: {formatDistanceToNow(new Date(summaryData.lastUpdated), { addSuffix: true })}
                        </p>
                    </CardFooter>
                </Card>

                <div className="flex flex-col gap-8 order-first lg:order-last">
                    <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
                        <CardHeader>
                           <CardTitle className="text-blue-900 dark:text-blue-200">How does this work?</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-blue-800 dark:text-blue-300">
                                This page is connected in real-time to your data. We use a powerful AI model to read all anonymous reminders and events from the last 7 days. It then identifies patterns and recurring topics to create the live summary you see here.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    };


    return (
       <div className="flex flex-col gap-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">AI Summary</h1>
                <p className="text-muted-foreground">
                    Get a real-time, high-level overview of building-wide feedback and activity.
                </p>
            </div>
            {loading ? renderLoadingState() : error ? renderErrorState() : renderContent()}
        </div>
    );
}
