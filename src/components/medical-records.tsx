'use client';

import { FileText, Calendar, Beaker, Stethoscope } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const medicalRecords = [
  {
    date: '2024-07-15',
    type: 'Consultation',
    doctor: 'Dr. Evelyn Reed',
    diagnosis: 'Viral Pharyngitis',
    reportUrl: '#',
    notes: 'Prescribed rest and hydration. Advised to monitor for worsening symptoms. Follow-up in one week if no improvement.',
  },
  {
    date: '2024-06-22',
    type: 'Lab Test',
    doctor: 'Pathology Labs',
    diagnosis: 'Complete Blood Count (CBC)',
    reportUrl: '#',
    notes: 'All markers within normal range. No signs of infection or anemia.',
  },
  {
    date: '2024-03-10',
    type: 'Consultation',
    doctor: 'Dr. Ben Carter',
    diagnosis: 'Seasonal Allergies',
    reportUrl: '#',
    notes: 'Patient reported sneezing, itchy eyes, and nasal congestion. Prescribed an antihistamine. Recommended avoiding known allergens.',
  },
];

export default function MedicalRecords() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Medical Records</CardTitle>
                <CardDescription>Your complete health history and reports.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {medicalRecords.map((record, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger>
                                <div className="flex justify-between items-center w-full pr-4">
                                    <div className="flex items-center gap-4">
                                        {record.type === 'Consultation' ? <Stethoscope className="h-5 w-5 text-blue-500" /> : <Beaker className="h-5 w-5 text-purple-500" />}
                                        <div>
                                            <p className="font-semibold text-left">{record.diagnosis}</p>
                                            <p className="text-xs text-muted-foreground text-left">{record.doctor}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline">{record.type}</Badge>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Calendar className="h-3 w-3"/>
                                            {record.date}
                                        </div>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-2 pl-6 pr-4">
                                <p className="text-sm text-muted-foreground">{record.notes}</p>
                                <Button size="sm" variant="outline" onClick={() => window.open(record.reportUrl, '_blank')}>
                                    <FileText className="mr-2 h-4 w-4" />
                                    View Full Report
                                </Button>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
    );
}

    