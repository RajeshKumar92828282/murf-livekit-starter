'use client';

import React from 'react';
import { Mic, Volume2, Play } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Start',
      description: 'Tap Start Conversation.',
      icon: Play,
      color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 border-teal-200 dark:border-teal-800',
    },
    {
      number: '02',
      title: 'Speak',
      description: 'Ask your health question naturally.',
      icon: Mic,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    },
    {
      number: '03',
      title: 'Listen',
      description: 'Health Access AI responds with voice.',
      icon: Volume2,
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 border-sky-200 dark:border-sky-800',
    },
  ];

  return (
    <section id="how-it-works-section" className="w-full py-12 sm:py-16 bg-slate-50/60 dark:bg-slate-900/40 border-y border-slate-200/60 dark:border-slate-800/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How It Works
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-medium">
            Get health information in three simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {steps.map((step) => {
            const IconComponent = step.icon;
            return (
              <div
                key={step.number}
                className="relative flex flex-col items-center text-center p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="absolute top-4 left-5 text-xs font-black text-slate-300 dark:text-slate-700 tracking-widest">
                  {step.number}
                </div>

                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${step.color} mb-4 mt-2 shadow-2xs`}>
                  <IconComponent className="h-6 w-6" />
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
