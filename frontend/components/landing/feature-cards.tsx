'use client';

import React from 'react';
import { Mic, Zap, Globe, Smartphone } from 'lucide-react';

export function FeatureCards() {
  const features = [
    {
      icon: Mic,
      title: 'Voice First',
      description: 'Talk naturally without typing.',
    },
    {
      icon: Zap,
      title: 'Fast Response',
      description: 'Get a quick voice response.',
    },
    {
      icon: Globe,
      title: 'Accessible',
      description: 'Designed for simple interaction.',
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Works across phones and desktops.',
    },
  ];

  return (
    <section id="about-section" className="w-full py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Designed for Simple Access
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-medium">
            Empowering everyone with natural voice assistance
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature, idx) => {
            const IconComponent = feature.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center p-5 bg-white/80 dark:bg-slate-900/80 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-teal-200 dark:hover:border-teal-800 transition-all"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400 border border-teal-100 dark:border-teal-900 mb-3">
                  <IconComponent className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
