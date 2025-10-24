
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Stethoscope, Loader2 } from 'lucide-react';
import { voiceAssistedOnboarding } from '@/ai/flows/voice-assisted-onboarding';
import { useToast } from '@/hooks/use-toast';
import VoiceRecorder from './voice-recorder';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español (Spanish)' },
    { code: 'fr', name: 'Français (French)' },
    { code: 'de', name: 'Deutsch (German)' },
    { code: 'pt', name: 'Português (Portuguese)' },
    { code: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
];

const onboardingSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  language: z.string({ required_error: 'Please select a language.' }),
});

export type OnboardingData = z.infer<typeof onboardingSchema>;

interface OnboardingProps {
  onComplete: (data: OnboardingData) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<OnboardingData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: '',
      language: 'en',
    },
  });

  async function onSubmit(data: OnboardingData) {
    setIsLoading(true);
    try {
      const { onboardingScriptAudio } = await voiceAssistedOnboarding(data);
      const audio = new Audio(onboardingScriptAudio);
      audio.play();
      audio.onended = () => {
        onComplete(data);
      };
      audio.onerror = () => {
        toast({
            title: 'Audio Error',
            description: 'Could not play voice guidance. Proceeding without audio.',
            variant: 'destructive',
          });
        onComplete(data);
      }
    } catch (error: any) {
      console.error('Onboarding failed:', error);
      let description = 'Could not generate voice guidance. Proceeding without audio.';
      if (error?.message?.includes('429')) {
        description = 'Voice guidance is temporarily unavailable due to high demand (API rate limit exceeded). Proceeding without audio.';
      }
       toast({
        title: 'Voice Onboarding Skipped',
        description: description,
        variant: 'destructive',
      });
      // Proceed without audio if the API call fails
      onComplete(data);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in-50 zoom-in-95 duration-500">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/20 text-primary rounded-full p-3 w-fit mb-4">
             <Stethoscope className="h-10 w-10" />
          </div>
          <CardTitle className="font-headline text-3xl">Welcome to MediHome</CardTitle>
          <CardDescription>Your trusted partner in accessible healthcare.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="e.g. Maria Garcia" {...field} />
                        <VoiceRecorder onTranscriptionComplete={(text) => form.setValue('name', text)} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Language</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {languageOptions.map((lang) => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <CardFooter className="p-0 pt-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Get Started
                </Button>
              </CardFooter>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
