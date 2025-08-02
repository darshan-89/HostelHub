'use server';
/**
 * @fileOverview A weekly summary AI agent.
 *
 * - summarizeReminders - A function that handles the weekly summary process.
 */

import { ai } from '@/ai/genkit';
import type { WeeklySummaryData, WeeklySummaryInput } from '@/ai/schemas/summary-schemas';
import { WeeklySummaryInputSchema, WeeklySummaryDataSchema } from '@/ai/schemas/summary-schemas';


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
