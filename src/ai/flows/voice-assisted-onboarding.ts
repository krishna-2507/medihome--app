'use server';

/**
 * @fileOverview A voice-assisted onboarding flow for new users with limited literacy.
 *
 * - voiceAssistedOnboarding - A function that guides users through the onboarding process with voice assistance.
 * - VoiceAssistedOnboardingInput - The input type for the voiceAssistedOnboarding function.
 * - VoiceAssistedOnboardingOutput - The return type for the voiceAssistedOnboarding function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import wav from 'wav';

const VoiceAssistedOnboardingInputSchema = z.object({
  language: z
    .string()
    .describe('The language in which to provide voice assistance.'),
  name: z.string().describe('The user name.'),
});
export type VoiceAssistedOnboardingInput = z.infer<
  typeof VoiceAssistedOnboardingInputSchema
>;

const VoiceAssistedOnboardingOutputSchema = z.object({
  onboardingScriptAudio: z.string().describe(
    `An audio data URI containing the onboarding script in the specified language.
The audio is base64 encoded WAV format.
It should provide a welcome message and instructions on how to use the app.`
  ),
});
export type VoiceAssistedOnboardingOutput = z.infer<
  typeof VoiceAssistedOnboardingOutputSchema
>;

export async function voiceAssistedOnboarding(
  input: VoiceAssistedOnboardingInput
): Promise<VoiceAssistedOnboardingOutput> {
  return voiceAssistedOnboardingFlow(input);
}

const voiceAssistedOnboardingPrompt = ai.definePrompt({
  name: 'voiceAssistedOnboardingPrompt',
  input: {schema: VoiceAssistedOnboardingInputSchema},
  prompt: `You are an AI assistant that helps new users onboard to the MediHome app.
  The user's name is {{{name}}}. Please provide a welcome message and instructions on how to use the app in the specified language: {{{language}}}.
  The message must be short (less than 30 words).  Speak directly to the user.
  Example: Welcome to MediHome, {{{name}}}!  Tap the consultation button to talk to a doctor.
  `,
});

const voiceAssistedOnboardingFlow = ai.defineFlow(
  {
    name: 'voiceAssistedOnboardingFlow',
    inputSchema: VoiceAssistedOnboardingInputSchema,
    outputSchema: VoiceAssistedOnboardingOutputSchema,
  },
  async input => {
    const {text} = await voiceAssistedOnboardingPrompt(input);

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
      onboardingScriptAudio:
        'data:audio/wav;base64,' + (await toWav(audioBuffer)),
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
