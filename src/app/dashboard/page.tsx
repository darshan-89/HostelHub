import { EventList } from "@/components/dashboard/EventList"

export default function DashboardPage() {
  const userName = "Darsh" // In a real app, you'd get this from user data

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Hi, {userName}!</h1>
        <p className="text-muted-foreground">
          Here are the upcoming academic events.
        </p>
      </div>
      <EventList />
    </div>
  )
}
