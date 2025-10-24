
'use client';

import {
  HeartPulse,
  Siren,
  Pill,
  ClipboardList,
  MessageSquare,
  Phone,
  Video,
  PlusCircle,
  Clock,
  Ambulance,
  Stethoscope,
  Mic,
  User,
  Languages,
  LogOut,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import VoiceAssistanceModal from './voice-assistance-modal';
import FirstAidModal from './first-aid-modal';
import SymptomChecker from './symptom-checker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import MedicalRecords from './medical-records';
import TollFreeModal from './toll-free-modal';
import HealthWorkerModal from './health-worker-modal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import DoctorConsultationModal from './doctor-consultation-modal';

interface DashboardProps {
  user: { name: string; language: string };
  onLogout: () => void;
}

const firstAidTopics = [
  { topic: 'Burns', icon: <PlusCircle className="h-6 w-6 text-red-500" /> },
  { topic: 'Cuts', icon: <PlusCircle className="h-6 w-6 text-red-500" /> },
  { topic: 'Choking', icon: <PlusCircle className="h-6 w-6 text-red-500" /> },
  { topic: 'Fractures', icon: <PlusCircle className="h-6 w-6 text-red-500" /> },
];

const reminders = [
  { time: '8:00 AM', medicine: 'Paracetamol', dose: '1 tablet' },
  { time: '2:00 PM', medicine: 'Amoxicillin', dose: '1 capsule' },
  { time: '9:00 PM', medicine: 'Vitamin C', dose: '1 tablet' },
];

const prescriptions = [
  { doctor: 'Dr. Smith', date: '2024-07-28', status: 'Pending Delivery' },
  { doctor: 'Dr. Jones', date: '2024-07-25', status: 'Delivered' },
];

const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español (Spanish)' },
    { code: 'fr', name: 'Français (French)' },
    { code: 'de', name: 'Deutsch (German)' },
    { code: 'pt', name: 'Português (Portuguese)' },
    { code: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
];

const EMERGENCY_NUMBER = '102'; // Example emergency number for India

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [isVoiceModalOpen, setVoiceModalOpen] = useState(false);
  const [selectedFirstAidTopic, setSelectedFirstAidTopic] = useState<string | null>(null);
  const [currentLanguage, setCurrentLanguage] = useState(user.language);
  const [isTollFreeModalOpen, setTollFreeModalOpen] = useState(false);
  const [isHealthWorkerModalOpen, setHealthWorkerModalOpen] = useState(false);
  const [isDoctorModalOpen, setDoctorModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-8 w-8 text-primary" />
            <h1 className="text-xl font-bold font-headline">MediHome</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="language-select" className="sr-only">Language</Label>
              <Select value={currentLanguage} onValueChange={setCurrentLanguage}>
                <SelectTrigger id="language-select" className="w-auto h-9 text-xs">
                  <Languages className="h-4 w-4 mr-1 text-muted-foreground" />
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {languageOptions.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setVoiceModalOpen(true)}>
              <Mic className="h-6 w-6" />
              <span className="sr-only">Voice Assistance</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-6 w-6 text-muted-foreground"/>
                  <span className="sr-only">User Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Welcome, {user.name}!</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto p-4 md:p-8 space-y-8">

        <Card className="bg-destructive/10 border-destructive shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-destructive">Emergency Support</CardTitle>
            <Siren className="h-6 w-6 text-destructive" />
          </CardHeader>
          <CardContent>
            <p className="text-destructive/80 mb-4">In case of a medical emergency, use the options below immediately.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full text-lg p-6">
                    <Ambulance className="mr-2 h-5 w-5" /> Call Ambulance
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Emergency Call</AlertDialogTitle>
                    <AlertDialogDescription>
                      You are about to call the emergency ambulance service at number {EMERGENCY_NUMBER}.
                      Only proceed if this is a genuine medical emergency.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction asChild>
                      <a href={`tel:${EMERGENCY_NUMBER}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        Call Now
                      </a>
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button variant="outline" className="w-full text-lg p-6 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive-foreground" onClick={() => setHealthWorkerModalOpen(true)}>
                <Stethoscope className="mr-2 h-5 w-5" /> Contact Health Worker
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Start a Consultation</CardTitle>
              <CardDescription>Connect with a doctor through various options.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Button size="lg" className="h-24 flex-col gap-2" onClick={() => setDoctorModalOpen(true)}><Video /> Video Call</Button>
                <Button size="lg" className="h-24 flex-col gap-2" variant="secondary" onClick={() => setDoctorModalOpen(true)}><Phone /> Audio Call</Button>
                <Button size="lg" className="h-24 flex-col gap-2" variant="secondary" onClick={() => setTollFreeModalOpen(true)}><MessageSquare /> SMS / Toll-Free</Button>
            </CardContent>
             <CardContent>
                <SymptomChecker language={currentLanguage} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>First Aid & Health Guides</CardTitle>
              <CardDescription>Quick help for common issues.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {firstAidTopics.map((item) => (
                  <li key={item.topic}>
                    <button onClick={() => setSelectedFirstAidTopic(item.topic)} className="w-full text-left">
                      <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent transition-colors">
                        <div className="flex items-center gap-3">
                          {item.icon}
                          <span className="font-medium">{item.topic}</span>
                        </div>
                        <HeartPulse className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          
          <Card className="lg:col-span-3">
             <MedicalRecords />
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Medicine Reminders</CardTitle>
              <CardDescription>Stay on track with your medication.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {reminders.map((reminder) => (
                  <li key={reminder.time} className="flex items-center gap-4 p-2 rounded-lg bg-secondary/50">
                    <Clock className="h-5 w-5 text-primary" />
                    <div className="flex-grow">
                      <p className="font-semibold">{reminder.medicine}</p>
                      <p className="text-sm text-muted-foreground">{reminder.dose}</p>
                    </div>
                    <Badge variant="outline" className="font-mono">{reminder.time}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Digital Prescriptions</CardTitle>
              <CardDescription>View and order your medicines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {prescriptions.map((px) => (
                <div key={px.date} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold">From {px.doctor}</p>
                    <p className="text-sm text-muted-foreground">Issued: {px.date}</p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-2">
                    <Badge variant={px.status === 'Delivered' ? 'secondary' : 'default'}>{px.status}</Badge>
                    {px.status !== 'Delivered' && <Button size="sm">Order Now</Button>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
      
      <VoiceAssistanceModal isOpen={isVoiceModalOpen} setIsOpen={setVoiceModalOpen} language={currentLanguage} />
      <TollFreeModal isOpen={isTollFreeModalOpen} setIsOpen={setTollFreeModalOpen} />
      <HealthWorkerModal isOpen={isHealthWorkerModalOpen} setIsOpen={setHealthWorkerModalOpen} />
      <DoctorConsultationModal isOpen={isDoctorModalOpen} setIsOpen={setDoctorModalOpen} />
      
      {selectedFirstAidTopic && (
        <FirstAidModal 
          topic={selectedFirstAidTopic} 
          language={currentLanguage}
          isOpen={!!selectedFirstAidTopic} 
          setIsOpen={() => setSelectedFirstAidTopic(null)} 
        />
      )}
    </>
  );
}
