'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Phone } from 'lucide-react';

interface HealthWorkerModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const healthWorkers = [
  {
    name: 'Aisha Khan',
    role: 'Community Nurse',
    contact: '+91 98765 43210',
    avatar: 'https://i.pravatar.cc/150?img=1',
  },
  {
    name: 'Rajesh Sharma',
    role: 'Field Medic',
    contact: '+91 98765 43211',
    avatar: 'https://i.pravatar.cc/150?img=2',
  },
  {
    name: 'Priya Singh',
    role: 'Health Visitor',
    contact: '+91 98765 43212',
    avatar: 'https://i.pravatar.cc/150?img=3',
  },
];

export default function HealthWorkerModal({ isOpen, setIsOpen }: HealthWorkerModalProps) {
  const handleClose = () => setIsOpen(false);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact a Health Worker</DialogTitle>
          <DialogDescription>
            Here is a list of available health workers in your area.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {healthWorkers.map((worker) => (
            <div key={worker.name} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={worker.avatar} alt={worker.name} />
                  <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{worker.name}</p>
                  <p className="text-sm text-muted-foreground">{worker.role}</p>
                  <p className="text-xs text-muted-foreground">{worker.contact}</p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline">
                <a href={`tel:${worker.contact}`}>
                  <Phone className="mr-2 h-4 w-4" />
                  Call
                </a>
              </Button>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
