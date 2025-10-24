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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Phone, Video, Stethoscope } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface DoctorConsultationModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const doctorsBySpecialty = {
  'General Physician': [
    { name: 'Dr. Ananya Sharma', avatar: 'https://i.pravatar.cc/150?img=4', contact: '+919876543210' },
    { name: 'Dr. Rohan Mehra', avatar: 'https://i.pravatar.cc/150?img=5', contact: '+919876543211' },
  ],
  'Cardiologist': [
    { name: 'Dr. Priya Gupta', avatar: 'https://i.pravatar.cc/150?img=6', contact: '+919876543212' },
  ],
  'Dermatologist': [
    { name: 'Dr. Sameer Ali', avatar: 'https://i.pravatar.cc/150?img=7', contact: '+919876543213' },
  ],
  'Pediatrician': [
    { name: 'Dr. Sunita Rao', avatar: 'https://i.pravatar.cc/150?img=8', contact: '+919876543214' },
    { name: 'Dr. Vikram Singh', avatar: 'https://i.pravatar.cc/150?img=9', contact: '+919876543215' },
  ],
};

export default function DoctorConsultationModal({ isOpen, setIsOpen }: DoctorConsultationModalProps) {
  const handleClose = () => setIsOpen(false);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Start a Consultation</DialogTitle>
          <DialogDescription>
            Choose a specialist and start a video or audio call.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[70vh] overflow-y-auto pr-2">
          <Accordion type="multiple" className="w-full space-y-2">
            {Object.entries(doctorsBySpecialty).map(([specialty, doctors]) => (
              <AccordionItem value={specialty} key={specialty}>
                <AccordionTrigger>
                  <div className="flex items-center gap-3">
                     <Stethoscope className="h-5 w-5 text-primary" />
                    <span className="font-semibold">{specialty}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    {doctors.map((doctor) => (
                      <div key={doctor.name} className="flex items-center justify-between p-3 border rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarImage src={doctor.avatar} alt={doctor.name} />
                            <AvatarFallback>{doctor.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{doctor.name}</p>
                            <p className="text-sm text-muted-foreground">{specialty}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button asChild size="sm">
                            <a href={`tel:${doctor.contact}`}>
                              <Phone className="mr-2 h-4 w-4" /> Audio
                            </a>
                          </Button>
                           <Button asChild size="sm" variant="outline">
                            <a href={`#`}>
                              <Video className="mr-2 h-4 w-4" /> Video
                            </a>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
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
