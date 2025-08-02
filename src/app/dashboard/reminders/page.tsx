import { ReminderList } from "@/components/dashboard/ReminderList";
import { SendReminderForm } from "@/components/dashboard/SendReminderForm";

export default function RemindersPage() {

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
       <div className="flex flex-col gap-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Reminders</h1>
            <p className="text-muted-foreground">
                View and send anonymous reminders to different floors.
            </p>
        </div>
        <ReminderList />
      </div>
      <div className="flex flex-col gap-8">
        <SendReminderForm />
      </div>
    </div>
  )
}
