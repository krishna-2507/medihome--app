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
import wav from 'wav';

const VoiceButtonAssistanceInputSchema = z.object({
  query: z.string().describe('The user query from the voice button.'),
  language: z.string().describe('The language for the response.'),
});
export type VoiceButtonAssistanceInput = z.infer<
  typeof VoiceButtonAssistanceInputSchema
>;

const VoiceButtonAssistanceOutputSchema = z.object({
  response: z.string().describe('The text response to the user query.'),
  audioResponse: z
    .string()
    .describe('The audio response encoded as a data URI.'),
});
export type VoiceButtonAssistanceOutput = z.infer<
  typeof VoiceButtonAssistanceOutputSchema
>;

export async function voiceButtonAssistance(
  input: VoiceButtonAssistanceInput
): Promise<VoiceButtonAssistanceOutput> {
  return voiceButtonAssistanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceButtonAssistancePrompt',
  input: {schema: z.object({query: z.string(), language: z.string()})},
  output: {schema: z.object({response: z.string()})},
  prompt: `You are a helpful AI assistant for the MediHome application.

  Respond to the following user query in the specified language: {{{language}}}.
  User Query: {{{query}}}`,
});

const voiceButtonAssistanceFlow = ai.defineFlow(
  {
    name: 'voiceButtonAssistanceFlow',
    inputSchema: VoiceButtonAssistanceInputSchema,
    outputSchema: VoiceButtonAssistanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);

    if (!output?.response) {
      throw new Error('No response generated');
    }

    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: output.response,
    });

    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    return {
      response: output.response,
      audioResponse: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
