import { AddEventForm } from "@/components/dashboard/AddEventForm";
import { EventList } from "@/components/dashboard/EventList"
import { ReminderList } from "@/components/dashboard/ReminderList";
import { SendReminderForm } from "@/components/dashboard/SendReminderForm";
import { SilentZoneAlert } from "@/components/dashboard/SilentZoneAlert";

export default function DashboardPage() {
  const userName = "Darsh" // In a real app, you'd get this from user data

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hi, {userName}!</h1>
          <p className="text-muted-foreground">
            Here are the upcoming academic events.
          </p>
        </div>
        <EventList />
      </div>
      <div className="order-first lg:order-last flex flex-col gap-8">
        <SilentZoneAlert />
        <AddEventForm />
        <SendReminderForm />
        <ReminderList />
      </div>
    </div>
  )
}
