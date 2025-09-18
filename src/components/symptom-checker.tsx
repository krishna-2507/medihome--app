'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { analyzeSymptomsAndSuggestDoctor } from '@/ai/flows/ai-symptom-analysis-for-doctor-connection';
import VoiceRecorder from './voice-recorder';

const symptomSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in at least 10 characters.'),
});

type SymptomAnalysisResult = {
  doctorNeeded: boolean;
  analysisSummary: string;
};

export default function SymptomChecker() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SymptomAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      const analysis = await analyzeSymptomsAndSuggestDoctor(values);
      setResult(analysis);
    } catch (e) {
      setError('Failed to analyze symptoms. Please try again later.');
    } finally {
      setIsLoading(false);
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
        <Alert variant={result.doctorNeeded ? 'destructive' : 'default'} className="mt-4">
          {result.doctorNeeded ? <AlertCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          <AlertTitle>
            {result.doctorNeeded ? 'Doctor Consultation Recommended' : 'Analysis Complete'}
          </AlertTitle>
          <AlertDescription>
            {result.analysisSummary}
            <p className="mt-2">
              {result.doctorNeeded
                ? 'Based on this, we recommend connecting with a doctor using one of the options above.'
                : 'Based on this analysis, immediate medical attention may not be required. Continue to monitor your symptoms.'
              }
            </p>
          </AlertDescription>
        </Alert>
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
