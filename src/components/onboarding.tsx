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
import { selectLanguage } from '@/ai/flows/select-language-flow';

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
      language: '',
    },
  });

  async function onSubmit(data: OnboardingData) {
    setIsLoading(true);
    try {
      const { languageCode } = await selectLanguage({ spokenLanguage: data.language });
      
      const submissionData = { ...data, language: languageCode };

      const { onboardingScriptAudio } = await voiceAssistedOnboarding(submissionData);
      const audio = new Audio(onboardingScriptAudio);
      audio.play();
      audio.onended = () => {
        onComplete(submissionData);
      };
      audio.onerror = () => {
        toast({
            title: 'Audio Error',
            description: 'Could not play voice guidance. Proceeding without audio.',
            variant: 'destructive',
          });
        onComplete(submissionData);
      }
    } catch (error) {
      console.error('Onboarding failed:', error);
      toast({
        title: 'Onboarding Error',
        description: 'Could not process your request. Please try again.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  }

  const handleLanguageTranscription = async (text: string) => {
    form.setValue('language', text);
  };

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
                     <FormControl>
                      <div className="relative">
                        <Input placeholder="e.g. 'English' or 'Español'" {...field} />
                        <VoiceRecorder onTranscriptionComplete={handleLanguageTranscription} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8" />
                      </div>
                    </FormControl>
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
