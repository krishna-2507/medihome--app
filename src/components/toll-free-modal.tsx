'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';

interface TollFreeModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function TollFreeModal({ isOpen, setIsOpen }: TollFreeModalProps) {
  const handleClose = () => setIsOpen(false);
  const TOLL_FREE_NUMBER = '1-800-MED-HOME';

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Toll-Free Service</DialogTitle>
          <DialogDescription>
            You can reach us via SMS or by calling our toll-free number.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-center">
            <p className="text-sm text-muted-foreground">Our Toll-Free Number is:</p>
            <p className="text-2xl font-bold tracking-widest text-primary my-2">{TOLL_FREE_NUMBER}</p>
            <Button asChild>
                <a href={`tel:${TOLL_FREE_NUMBER.replace(/-/g, '')}`}>
                    <Phone className="mr-2 h-4 w-4" /> Call Now
                </a>
            </Button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
