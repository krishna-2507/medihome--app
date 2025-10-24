'use server';

/**
 * @fileOverview A Genkit flow for selecting a language code based on spoken language name.
 *
 * - selectLanguage - A function that takes a spoken language and returns the corresponding language code.
 * - SelectLanguageInput - The input type for the selectLanguage function.
 * - SelectLanguageOutput - The return type for the selectLanguage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'hi', name: 'Hindi' },
    { code: 'bn', name: 'Bengali' },
    { code: 'ta', name: 'Tamil' },
    { code: 'te', name: 'Telugu' },
    { code: 'mr', name: 'Marathi' },
    { code: 'gu', name: 'Gujarati' },
];

const SelectLanguageInputSchema = z.object({
  spokenLanguage: z
    .string()
    .describe('The language spoken by the user, e.g., "English", "Español".'),
});
export type SelectLanguageInput = z.infer<typeof SelectLanguageInputSchema>;

const SelectLanguageOutputSchema = z.object({
  languageCode: z
    .string()
    .describe('The two-letter language code (e.g., "en", "es").'),
});
export type SelectLanguageOutput = z.infer<typeof SelectLanguageOutputSchema>;

export async function selectLanguage(
  input: SelectLanguageInput
): Promise<SelectLanguageOutput> {
  return selectLanguageFlow(input);
}

const selectLanguagePrompt = ai.definePrompt({
  name: 'selectLanguagePrompt',
  input: { schema: SelectLanguageInputSchema },
  output: { schema: SelectLanguageOutputSchema },
  prompt: `You are a language selection assistant. Based on the user's spoken language, determine the correct two-letter language code from the available options.

Available languages with their codes:
${languageOptions.map(l => `- ${l.name} (${l.code})`).join('\n')}

User's spoken language: {{{spokenLanguage}}}

Return the corresponding two-letter language code. For example, if the user says "Spanish" or "Español", the output should be "es". If the language is not in the list, default to "en".
`,
});

const selectLanguageFlow = ai.defineFlow(
  {
    name: 'selectLanguageFlow',
    inputSchema: SelectLanguageInputSchema,
    outputSchema: SelectLanguageOutputSchema,
  },
  async input => {
    const { output } = await selectLanguagePrompt(input);
    if (!output?.languageCode) {
      throw new Error('Could not determine language code.');
    }
    // Final validation to ensure the code is one of the available options.
    const isValidCode = languageOptions.some(l => l.code === output.languageCode);
    if (!isValidCode) {
      return { languageCode: 'en' }; // Default to English if invalid code is returned
    }
    return output;
  }
);
