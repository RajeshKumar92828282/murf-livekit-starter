'use client';

import React from 'react';
import { Stethoscope } from 'lucide-react';

export function HealthDisclaimer() {
  return (
    <footer className="w-full py-8 border-t border-slate-200/60 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-950/40">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed text-pretty flex items-center justify-center gap-1.5">
          <Stethoscope className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>
            Health Access AI provides general health information and does not replace a qualified healthcare professional.
          </span>
        </p>
      </div>
    </footer>
  );
}
