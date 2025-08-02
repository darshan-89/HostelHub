'use server';
/**
 * @fileOverview An AI flow to summarize reminders and events from the past week.
 *
 * - summarizeReminders - A function that handles the reminder and event summarization process.
 * - SummarizeRemindersInput - The input type for the summarizeReminders function.
 * - SummarizeRemindersOutput - The return type for the summarizeReminders function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { subDays, startOfDay } from 'date-fns';

const SummarizeRemindersInputSchema = z.object({}).optional();
export type SummarizeRemindersInput = z.infer<typeof SummarizeRemindersInputSchema>;

const SummarizeRemindersOutputSchema = z.object({
  summary: z.string().describe("A concise summary of the week's reminders and events."),
  keyThemes: z.array(z.string()).describe('A list of key themes or topics that appeared frequently in the reminders and events.'),
  lastUpdated: z.string().describe('The timestamp when the summary was generated.'),
});
export type SummarizeRemindersOutput = z.infer<typeof SummarizeRemindersOutputSchema>;

// Helper function to fetch recent reminders
async function getRecentReminders() {
    const oneWeekAgo = subDays(new Date(), 7);
    const remindersRef = collection(db, 'reminders');
    const q = query(remindersRef, where('createdAt', '>=', Timestamp.fromDate(oneWeekAgo)));
    const querySnapshot = await getDocs(q);

    const reminders = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            message: data.message,
            floor: data.location?.floor || data.floor, // Support both schemas
            createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
        };
    });
    return reminders;
}

// Helper function to fetch recent events
async function getRecentEvents() {
    const oneWeekAgo = subDays(new Date(), 7);
    const eventsRef = collection(db, 'events');
    const q = query(eventsRef, where('dateTime', '>=', Timestamp.fromDate(oneWeekAgo)));
    const querySnapshot = await getDocs(q);

    const events = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            title: data.title,
            type: data.type,
            floor: data.location.floor,
            dateTime: (data.dateTime as Timestamp).toDate().toISOString(),
        };
    });
    return events;
}

const prompt = ai.definePrompt({
    name: 'summarizeRemindersPrompt',
    input: { schema: z.object({ reminders: z.array(z.any()), events: z.array(z.any()) }) },
    output: { schema: SummarizeRemindersOutputSchema },
    prompt: `You are an administrative assistant for a large academic building. Your task is to analyze a list of anonymous reminders and scheduled events from the last week and provide a helpful summary.

Analyze the following JSON data.
Reminders:
{{{json reminders}}}

Events:
{{{json events}}}

Based on all this data, please generate a summary that includes:
1.  A concise, one-paragraph summary of the general sentiment, most common issues reported in reminders, and any correlation with scheduled events (e.g., more noise complaints on floors with interviews).
2.  A list of the top 3-5 key themes (e.g., "Noise Complaints", "Cleanliness", "Exam Preparations", "Interview Traffic").

Keep the tone professional and objective. The goal is to inform building management about the key issues from the past week.
If there is no data for both reminders and events, just state that no activity was recorded this past week.
If there are events but no reminders, summarize the types of events that occurred.
If there are reminders but no events, summarize the reminders.
`,
});


const summarizeRemindersFlow = ai.defineFlow(
  {
    name: 'summarizeRemindersFlow',
    inputSchema: SummarizeRemindersInputSchema,
    outputSchema: SummarizeRemindersOutputSchema,
  },
  async () => {
    const [reminders, events] = await Promise.all([
        getRecentReminders(),
        getRecentEvents()
    ]);
    
    if (reminders.length === 0 && events.length === 0) {
        return {
            summary: "No reminders were sent or events scheduled in the last week.",
            keyThemes: [],
            lastUpdated: new Date().toISOString(),
        }
    }
    
    const { output } = await prompt({reminders, events});

    if(!output) {
      throw new Error("The AI model did not return a valid summary.");
    }
    
    return {
        ...output,
        lastUpdated: new Date().toISOString(),
    };
  }
);


export async function summarizeReminders(input?: SummarizeRemindersInput): Promise<SummarizeRemindersOutput> {
    return summarizeRemindersFlow(input);
}
