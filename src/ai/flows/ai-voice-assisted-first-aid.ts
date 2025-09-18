'use server';
/**
 * @fileOverview An AI-powered voice-assisted first aid guide.
 *
 * - getFirstAidInstructionsWithVoice - A function that retrieves first aid instructions and provides them via voice.
 * - GetFirstAidInstructionsWithVoiceInput - The input type for the getFirstAidInstructionsWithVoice function.
 * - GetFirstAidInstructionsWithVoiceOutput - The return type for the getFirstAidInstructionsWithVoice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GetFirstAidInstructionsWithVoiceInputSchema = z.object({
  firstAidTopic: z.string().describe('The specific first aid topic to get instructions for (e.g., burns, cuts, choking).'),
  language: z.string().describe('The language in which the instructions should be provided (e.g., en, es, fr).'),
});
export type GetFirstAidInstructionsWithVoiceInput = z.infer<typeof GetFirstAidInstructionsWithVoiceInputSchema>;

const GetFirstAidInstructionsWithVoiceOutputSchema = z.object({
  spokenInstructions: z.string().describe('The first aid instructions in the specified language, converted to speech and encoded as a data URI.'),
});
export type GetFirstAidInstructionsWithVoiceOutput = z.infer<typeof GetFirstAidInstructionsWithVoiceOutputSchema>;

export async function getFirstAidInstructionsWithVoice(input: GetFirstAidInstructionsWithVoiceInput): Promise<GetFirstAidInstructionsWithVoiceOutput> {
  return firstAidInstructionsWithVoiceFlow(input);
}

const firstAidPrompt = ai.definePrompt({
  name: 'firstAidPrompt',
  input: {schema: GetFirstAidInstructionsWithVoiceInputSchema},
  prompt: `You are an expert first aid assistant. Provide clear and concise step-by-step instructions for the following first aid topic in the specified language:

Topic: {{{firstAidTopic}}}
Language: {{{language}}}

Instructions:`, // The instructions will be generated here.
});

const firstAidInstructionsWithVoiceFlow = ai.defineFlow(
  {
    name: 'firstAidInstructionsWithVoiceFlow',
    inputSchema: GetFirstAidInstructionsWithVoiceInputSchema,
    outputSchema: GetFirstAidInstructionsWithVoiceOutputSchema,
  },
  async input => {
    const {language, firstAidTopic} = input;
    const {text} = await firstAidPrompt({language, firstAidTopic});

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: text,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      spokenInstructions: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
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
