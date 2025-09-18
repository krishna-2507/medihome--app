'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { voiceButtonAssistance } from '@/ai/flows/voice-button-assistance';
import { Loader2, Bot, Volume2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import VoiceRecorder from './voice-recorder';

interface VoiceAssistanceModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  language: string;
}

export default function VoiceAssistanceModal({ isOpen, setIsOpen, language }: VoiceAssistanceModalProps) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [audioResponse, setAudioResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (audioResponse && !isPlaying) {
      const audio = new Audio(audioResponse);
      setIsPlaying(true);
      audio.play();
      audio.onended = () => {
        setIsPlaying(false);
      };
      audio.onerror = () => {
        setError('Could not play audio response.');
        setIsPlaying(false);
      };
    }
  }, [audioResponse, isPlaying]);

  const handleQuery = async () => {
    if (!query) return;
    setIsLoading(true);
    setResponse('');
    setAudioResponse('');
    setError(null);
    try {
      const result = await voiceButtonAssistance({ query, language });
      setResponse(result.response);
      setAudioResponse(result.audioResponse);
    } catch (e) {
      setError('Sorry, I could not process your request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
        setQuery('');
        setResponse('');
        setAudioResponse('');
        setError(null);
        setIsPlaying(false);
    }, 300);
  }

  const handlePlayAudio = () => {
    if (audioResponse && !isPlaying) {
       const audio = new Audio(audioResponse);
      setIsPlaying(true);
      audio.play();
      audio.onended = () => {
        setIsPlaying(false);
      };
      audio.onerror = () => {
        setError('Could not play audio response.');
        setIsPlaying(false);
      };
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Assistant</DialogTitle>
          <DialogDescription>
            Ask a question and our AI assistant will help you navigate the app or answer health queries.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Input
                id="voice-query"
                placeholder="Type or record your question..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
                disabled={isLoading || isPlaying}
                className="pr-12"
              />
              <VoiceRecorder onTranscriptionComplete={setQuery} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8" />
            </div>
            <Button onClick={handleQuery} disabled={isLoading || isPlaying || !query}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ask'}
            </Button>
          </div>
          {(response || error || isLoading) && (
            <div className="mt-4 p-4 bg-secondary/50 rounded-lg space-y-2 text-sm">
                <div className="flex items-center justify-between font-semibold">
                    <div className="flex items-center gap-2">
                        <Bot className="h-5 w-5 text-primary" />
                        <span>AI Response</span>
                    </div>
                     {audioResponse && (
                        <Button variant="ghost" size="icon" onClick={handlePlayAudio} disabled={isPlaying}>
                           {isPlaying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
                        </Button>
                    )}
                </div>
                {isLoading && !response && <p className="text-muted-foreground">Thinking...</p>}
                {response && <p>{response}</p>}
                {error && <Alert variant="destructive" className="mt-2"><AlertDescription>{error}</AlertDescription></Alert>}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
