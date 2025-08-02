'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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

const summaryPrompt = ai.definePrompt({
    name: "weeklySummaryPrompt",
    input: { schema: WeeklySummaryInputSchema },
    output: { schema: WeeklySummaryDataSchema },
    prompt: `You are an AI assistant for a building manager. Your task is to analyze weekly data of anonymous reminders and scheduled events to provide a concise, insightful summary.

Analyze the following data for the past 7 days:

{{#if reminders}}
Reminders:
{{#each reminders}}
- Floor: {{floor}}, Message: "{{message}}"
{{/each}}
{{/if}}

{{#if events}}
Events:
{{#each events}}
- Title: "{{title}}", Type: {{type}}, Floor: {{location.floor}}
{{/each}}
{{/if}}

{{#if (and (negate reminders) (negate events))}}
There were no reminders sent or events scheduled in the last week.
{{/if}}

Based on the data, generate a summary with the following components:
1.  **Overall Summary:** A brief, high-level overview.
2.  **Key Observations:** Note any correlations between reminders and events. Did noise complaints increase during exam periods? Were certain floors consistently getting reminders?
3.  **Actionable Insights:** Suggest a concrete action the building manager could take.

Your tone should be professional, helpful, and data-driven. If there is no data, state that clearly and concisely.`,
});

const summarizeRemindersFlow = ai.defineFlow(
  {
    name: 'summarizeRemindersFlow',
    inputSchema: WeeklySummaryInputSchema,
    outputSchema: WeeklySummaryDataSchema,
  },
  async (input) => {
    // If there's no data at all, return a default "no activity" summary
    if (input.reminders.length === 0 && input.events.length === 0) {
        return {
            overall_summary: "No reminders were sent or events scheduled in the last week.",
            key_observations: "There is no data to analyze for patterns or correlations.",
            actionable_insights: "No action is needed as there was no reported activity."
        };
    }
    
    const { output } = await summaryPrompt(input);
    return output!;
  }
);

export async function summarizeReminders(input: WeeklySummaryInput): Promise<WeeklySummaryData> {
  return await summarizeRemindersFlow(input);
}
