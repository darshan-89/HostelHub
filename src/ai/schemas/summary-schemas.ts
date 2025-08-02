import { z } from 'zod';

const ReminderSchema = z.object({
  id: z.string(),
  floor: z.string(),
  message: z.string(),
});

const EventSchema = z.object({
    id: z.string(),
    title: z.string(),
    type: z.enum(["exam", "interview", "internal"]),
    location: z.object({
        room: z.string(),
        floor: z.string(),
    }),
});

export const WeeklySummaryInputSchema = z.object({
  reminders: z.array(ReminderSchema).describe("A list of anonymous reminders sent in the last 7 days."),
  events: z.array(EventSchema).describe("A list of academic events scheduled in the last 7 days.")
});

export const WeeklySummaryDataSchema = z.object({
  overall_summary: z.string().describe("A high-level summary of the week's activities, combining insights from both reminders and events. Note if there was no activity."),
  key_observations: z.string().describe("Bulleted list of 2-3 key observations or patterns. For example, 'Frequent noise complaints on the 3rd Floor coincided with preparations for the Engineering midterm.' or 'No reminders were sent on days with no scheduled events.'"),
  actionable_insights: z.string().describe("A forward-looking suggestion. For example, 'Consider proactively designating the 3rd Floor as a silent zone during the next major exam week.' or 'The lack of complaints suggests the current event schedule is well-managed.'"),
});

export type WeeklySummaryInput = z.infer<typeof WeeklySummaryInputSchema>;
export type WeeklySummaryData = z.infer<typeof WeeklySummaryDataSchema>;
