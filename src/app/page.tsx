'use client';

import { useState } from 'react';
import Onboarding, { type OnboardingData } from '@/components/onboarding';
import Dashboard from '@/components/dashboard';

export default function Home() {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [userData, setUserData] = useState<OnboardingData | null>(null);

  const handleOnboardingComplete = (data: OnboardingData) => {
    setUserData(data);
    setOnboardingComplete(true);
  };

  const handleLogout = () => {
    setUserData(null);
    setOnboardingComplete(false);
  };

  return (
    <main className="min-h-screen bg-background">
      {!onboardingComplete ? (
        <Onboarding onComplete={handleOnboardingComplete} />
      ) : (
        userData && <Dashboard user={userData} onLogout={handleLogout} />
      )}
    </main>
  );
}
