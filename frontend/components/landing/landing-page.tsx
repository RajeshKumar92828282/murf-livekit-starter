'use client';

import React from 'react';
import { LandingHeader } from './landing-header';
import { HeroSection } from './hero-section';
import { HowItWorks } from './how-it-works';
import { FeatureCards } from './feature-cards';
import { HealthDisclaimer } from './health-disclaimer';

interface LandingPageProps {
  onStartConversation: () => void;
}

export function LandingPage({ onStartConversation }: LandingPageProps) {
  return (
    <div className="min-h-screen w-full flex flex-col bg-linear-to-b from-slate-50 via-teal-50/20 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      <LandingHeader />
      <main className="flex-1 w-full">
        <HeroSection onStartConversation={onStartConversation} />
        <HowItWorks />
        <FeatureCards />
      </main>
      <HealthDisclaimer />
    </div>
  );
}
