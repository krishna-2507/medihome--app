'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getFirstAidInstructionsWithVoice } from '@/ai/flows/ai-voice-assisted-first-aid';
import { Loader2, Volume2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from './ui/skeleton';

interface FirstAidModalProps {
  topic: string;
  language: string;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function FirstAidModal({ topic, language, isOpen, setIsOpen }: FirstAidModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<string[]>([]);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      setError(null);
      setInstructions([]);
      setAudioData(null);
      
      getFirstAidInstructionsWithVoice({ firstAidTopic: topic, language })
        .then(({ instructions, spokenInstructions }) => {
          setInstructions(instructions);
          setAudioData(spokenInstructions);
        })
        .catch((e) => {
          setError('Could not fetch first aid guidance. Please try again.');
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen, topic, language]);

  const handlePlayAudio = () => {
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
  };

  const handleClose = () => {
    setIsOpen(false);
    setError(null);
    setInstructions([]);
    setAudioData(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">First Aid: {topic}</DialogTitle>
          <DialogDescription>
            Follow these steps carefully. For serious injuries, call for help immediately.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                 <div key={i} className="flex gap-3 items-center">
                    <Skeleton className="h-6 w-6 rounded-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-4">
              {instructions.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <p className="text-sm">{step}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        {error && !isLoading && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <DialogFooter className="gap-2 sm:justify-end">
          <Button onClick={handlePlayAudio} disabled={isLoading || isAudioPlaying || !audioData}>
            {isAudioPlaying ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Volume2 className="mr-2 h-4 w-4" />
            )}
            Play Audio
          </Button>
          <Button variant="outline" onClick={handleClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
