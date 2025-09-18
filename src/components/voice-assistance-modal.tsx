'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { voiceButtonAssistance } from '@/ai/flows/voice-button-assistance';
import { Loader2, Bot } from 'lucide-react';

interface VoiceAssistanceModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function VoiceAssistanceModal({ isOpen, setIsOpen }: VoiceAssistanceModalProps) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuery = async () => {
    if (!query) return;
    setIsLoading(true);
    setResponse('');
    setError(null);
    try {
      const result = await voiceButtonAssistance({ query });
      setResponse(result.response);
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
        setError(null);
    }, 300);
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
          <div className="flex gap-4">
            <Input
              id="voice-query"
              placeholder="Type your question here..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
              disabled={isLoading}
            />
            <Button onClick={handleQuery} disabled={isLoading || !query}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ask'}
            </Button>
          </div>
          {(response || error || isLoading) && (
            <div className="mt-4 p-4 bg-secondary/50 rounded-lg space-y-2 text-sm">
                <div className="flex items-center gap-2 font-semibold">
                    <Bot className="h-5 w-5 text-primary" />
                    <span>AI Response</span>
                </div>
                {isLoading && <p className="text-muted-foreground">Thinking...</p>}
                {response && <p>{response}</p>}
                {error && <p className="text-destructive">{error}</p>}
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
