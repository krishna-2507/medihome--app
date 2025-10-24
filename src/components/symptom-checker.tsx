'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, AlertCircle, Volume2, Video, Phone, Stethoscope } from 'lucide-react';
import { analyzeSymptomsAndSuggestDoctor } from '@/ai/flows/ai-symptom-analysis-for-doctor-connection';
import VoiceRecorder from './voice-recorder';

const symptomSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in at least 10 characters.'),
});

type Doctor = {
  name: string;
  specialty: string;
}

type SymptomAnalysisResult = {
  doctorNeeded: boolean;
  analysisSummary: string;
  audioAnalysis: string;
  recommendedDoctors?: Doctor[];
};

export default function SymptomChecker({ language }: { language: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SymptomAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const form = useForm<z.infer<typeof symptomSchema>>({
    resolver: zodResolver(symptomSchema),
    defaultValues: {
      symptoms: '',
    }
  });

  async function onSubmit(values: z.infer<typeof symptomSchema>) {
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const analysis = await analyzeSymptomsAndSuggestDoctor({ ...values, language });
      setResult(analysis);
      if (analysis.audioAnalysis) {
        handlePlayAudio(analysis.audioAnalysis);
      }
    } catch (e) {
      setError('Failed to analyze symptoms. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  const handlePlayAudio = (audioData: string) => {
    if (audioData && !isAudioPlaying) {
      const audio = new Audio(audioData);
      setIsAudioPlaying(true);
      audio.play();
      audio.onended = () => setIsAudioPlaying(false);
      audio.onerror = () => {
        setError('Could not play audio guidance.');
        setIsAudioPlaying(false);
      };
    }
  }

  return (
    <div className="mt-4 border-t pt-4">
      <h4 className="font-semibold mb-2">AI Symptom Analysis</h4>
      <p className="text-sm text-muted-foreground mb-4">
        For users without smartphones, this tool helps decide if a doctor call is needed. Describe symptoms to get a recommendation.
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="symptoms"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Textarea 
                      placeholder="e.g., 'I have a high fever, a persistent headache, and a sore throat...'" 
                      {...field} 
                      rows={4}
                      className="pr-12"
                    />
                    <VoiceRecorder onTranscriptionComplete={(text) => form.setValue('symptoms', field.value ? `${field.value} ${text}`: text)} className="absolute bottom-2 right-2 h-8 w-8" />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Analyze Symptoms
          </Button>
        </form>
      </Form>

      {result && (
        <div className="mt-4 space-y-4">
          <Alert variant={result.doctorNeeded ? 'destructive' : 'default'}>
            <div className="flex items-start justify-between">
              <div className="flex-grow">
                 {result.doctorNeeded ? <AlertCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                <AlertTitle>
                  {result.doctorNeeded ? 'Doctor Consultation Recommended' : 'Analysis Complete'}
                </AlertTitle>
                <AlertDescription>
                  {result.analysisSummary}
                </AlertDescription>
              </div>
              {result.audioAnalysis && (
                <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(result.audioAnalysis)} disabled={isAudioPlaying}>
                  {isAudioPlaying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </Alert>

          {result.doctorNeeded && result.recommendedDoctors && (
            <div>
              <h4 className="font-semibold mb-2">Recommended Specialists</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.recommendedDoctors.map((doctor, index) => (
                  <div key={index} className="p-4 border rounded-lg flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Stethoscope className="h-6 w-6 text-primary" />
                        <div>
                          <p className="font-semibold">{doctor.name}</p>
                          <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <Button className="w-full"><Video className="mr-2 h-4 w-4" /> Video Call</Button>
                        <Button variant="secondary" className="w-full"><Phone className="mr-2 h-4 w-4" /> Audio Call</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
       {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
