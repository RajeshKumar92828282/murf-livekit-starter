'use client';

import React from 'react';
import { Mic, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroVisual } from './hero-visual';

interface HeroSectionProps {
  onStartConversation: () => void;
}

export function HeroSection({ onStartConversation }: HeroSectionProps) {
  return (
    <section className="w-full pt-8 pb-12 sm:pt-14 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Text & Primary CTA */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800/80 text-teal-700 dark:text-teal-300 text-xs font-semibold tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Voice-First Health Assistant</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Your Health, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-teal-600 via-sky-600 to-teal-500 bg-clip-text text-transparent">
                Just a Conversation Away.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed font-medium">
              Get simple health information through a natural voice conversation with Health Access AI.
            </p>

            {/* Primary CTA Button */}
            <div className="pt-2 w-full sm:w-auto flex flex-col items-center lg:items-start gap-3">
              <Button
                size="lg"
                onClick={onStartConversation}
                className="w-full sm:w-auto px-8 h-15 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg shadow-xl shadow-teal-600/25 hover:shadow-teal-600/40 transition-all flex items-center justify-center gap-3 active:scale-98"
              >
                <Mic className="h-6 w-6" />
                Start Conversation
              </Button>

              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">
                Voice-first • Simple • Accessible
              </p>
            </div>
          </div>

          {/* Right Column: Hero Visual */}
          <div className="lg:col-span-5 w-full flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
