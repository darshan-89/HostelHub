'use server';
/**
 * @fileOverview An AI flow to summarize reminders from the past week.
 *
 * - summarizeReminders - A function that handles the reminder summarization process.
 * - SummarizeRemindersInput - The input type for the summarizeReminders function.
 * - SummarizeRemindersOutput - The return type for the summarizeReminders function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { subDays } from 'date-fns';

const SummarizeRemindersInputSchema = z.object({}).optional();
export type SummarizeRemindersInput = z.infer<typeof SummarizeRemindersInputSchema>;

const SummarizeRemindersOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the week\'s reminders.'),
  keyThemes: z.array(z.string()).describe('A list of key themes or topics that appeared frequently in the reminders.'),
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
            floor: data.location.floor,
            createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
        };
    });
    return reminders;
}

const prompt = ai.definePrompt({
    name: 'summarizeRemindersPrompt',
    input: { schema: z.object({ reminders: z.array(z.any()) }) },
    output: { schema: SummarizeRemindersOutputSchema },
    prompt: `You are an administrative assistant for a large academic building. Your task is to analyze a list of anonymous reminders sent by occupants over the last week and provide a helpful summary.

Analyze the following JSON data which contains the reminders:
{{{json reminders}}}

Based on the data, please generate a summary that includes:
1.  A concise, one-paragraph summary of the general sentiment and most common issues reported.
2.  A list of the top 3-5 key themes (e.g., "Noise Complaints", "Cleanliness", "General Announcements").

Keep the tone professional and objective. The goal is to inform building management about the key issues from the past week.
`,
});


const summarizeRemindersFlow = ai.defineFlow(
  {
    name: 'summarizeRemindersFlow',
    inputSchema: SummarizeRemindersInputSchema,
    outputSchema: SummarizeRemindersOutputSchema,
  },
  async () => {
    const reminders = await getRecentReminders();
    
    if (reminders.length === 0) {
        return {
            summary: "No reminders were sent in the last week.",
            keyThemes: [],
            lastUpdated: new Date().toISOString(),
        }
    }
    
    const { output } = await prompt({reminders});

    if(!output) {
      throw new Error("The AI model did not return a valid summary.");
    }
    
    return {
        ...output,
        lastUpdated: new Date().toISOString(),
    };
  }
);


export async function summarizeReminders(input: SummarizeRemindersInput): Promise<SummarizeRemindersOutput> {
    return summarizeRemindersFlow(input);
}
