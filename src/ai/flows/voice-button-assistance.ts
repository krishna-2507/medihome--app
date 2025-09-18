'use server';

/**
 * @fileOverview An AI assistant that can be accessed via a voice button in the menu bar.
 *
 * - voiceButtonAssistance - A function that handles the user's request and returns a response.
 * - VoiceButtonAssistanceInput - The input type for the voiceButtonAssistance function.
 * - VoiceButtonAssistanceOutput - The return type for the voiceButtonAssistance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceButtonAssistanceInputSchema = z.object({
  query: z.string().describe('The user query from the voice button.'),
});
export type VoiceButtonAssistanceInput = z.infer<typeof VoiceButtonAssistanceInputSchema>;

const VoiceButtonAssistanceOutputSchema = z.object({
  response: z.string().describe('The response to the user query.'),
});
export type VoiceButtonAssistanceOutput = z.infer<typeof VoiceButtonAssistanceOutputSchema>;

export async function voiceButtonAssistance(
  input: VoiceButtonAssistanceInput
): Promise<VoiceButtonAssistanceOutput> {
  return voiceButtonAssistanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceButtonAssistancePrompt',
  input: {schema: VoiceButtonAssistanceInputSchema},
  output: {schema: VoiceButtonAssistanceOutputSchema},
  prompt: `You are a helpful AI assistant for the MediHome application.

  Respond to the following user query:
  {{{query}}}`,
});

const voiceButtonAssistanceFlow = ai.defineFlow(
  {
    name: 'voiceButtonAssistanceFlow',
    inputSchema: VoiceButtonAssistanceInputSchema,
    outputSchema: VoiceButtonAssistanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
