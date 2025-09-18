'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getFirstAidInstructionsWithVoice } from '@/ai/flows/ai-voice-assisted-first-aid';
import { Loader2, Volume2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface FirstAidModalProps {
  topic: string;
  language: string;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const instructionsData: Record<string, string[]> = {
    'Burns': [
        'Cool the burn. Hold the burned area under cool (not cold) running water or apply a cool, wet compress until the pain eases.',
        'Remove rings or other tight items from the burned area. Try to do this quickly and gently, before the area swells.',
        'Don’t break blisters. Fluid-filled blisters protect against infection.',
        'Apply lotion. Once a burn is completely cooled, apply a lotion, such as one that contains aloe vera.',
        'Bandage the burn. Cover the burn with a sterile gauze bandage (not fluffy cotton).',
    ],
    'Cuts': [
        'Stop the Bleeding. Apply direct pressure on the cut or wound with a clean cloth, tissue, or piece of gauze.',
        'Clean the Cut. Rinse the cut with water to remove any dirt and debris.',
        'Apply an Antibiotic. Apply a thin layer of an antibiotic ointment to help keep the surface moist and prevent infection.',
        'Cover the Cut. Apply a bandage, to keep the cut clean and keep harmful bacteria out.',
        'Change the Dressing. Do this at least once a day or whenever the bandage becomes wet or dirty.',
    ],
    'Choking': [
        'Give 5 back blows. Stand to the side and just behind a choking adult. For a child, kneel down behind. Place one arm across the person\'s chest for support. Bend the person over at the waist so that the upper body is parallel with the ground. Deliver five separate back blows between the person\'s shoulder blades with the heel of your hand.',
        'Give 5 abdominal thrusts. Perform five abdominal thrusts (also known as the Heimlich maneuver).',
        'Alternate between 5 blows and 5 thrusts until the blockage is dislodged.',
    ],
    'Fractures': [
        'Stop any bleeding. Apply pressure to the wound with a sterile bandage, a clean cloth or a clean piece of clothing.',
        'Immobilize the injured area. Don\'t try to realign the bone or push a bone that\'s sticking out back in.',
        'Apply ice packs to limit swelling and help relieve pain. Don\'t apply ice directly to the skin.',
        'Treat for shock. If the person feels faint or is breathing in short, rapid breaths, lay the person down with the head slightly lower than the trunk and, if possible, elevate the legs.',
    ],
};

export default function FirstAidModal({ topic, language, isOpen, setIsOpen }: FirstAidModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const instructions = instructionsData[topic] || [];

  const handlePlayAudio = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { spokenInstructions } = await getFirstAidInstructionsWithVoice({ firstAidTopic: topic, language });
      const audio = new Audio(spokenInstructions);
      audio.play();
      audio.onended = () => setIsLoading(false);
      audio.onerror = () => {
          setError('Could not play audio guidance.');
          setIsLoading(false);
      }
    } catch (e) {
      setError('Could not generate voice guidance. Please try again.');
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setError(null);
  }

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
        </div>
        
        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        <DialogFooter className="gap-2 sm:justify-end">
            <Button onClick={handlePlayAudio} disabled={isLoading}>
                {isLoading ? (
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
