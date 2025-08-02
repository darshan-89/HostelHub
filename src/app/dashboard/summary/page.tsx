import { WeeklySummary } from "@/components/dashboard/WeeklySummary";

export default function SummaryPage() {

  return (
    <div className="flex flex-col gap-8">
       <div>
            <h1 className="text-3xl font-bold tracking-tight">AI-Powered Weekly Summary</h1>
            <p className="text-muted-foreground">
                An intelligent analysis of all reminders and events from the past 7 days.
            </p>
        </div>
        <WeeklySummary />
    </div>
  )
}
