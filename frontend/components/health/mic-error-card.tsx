'use client';

import React from 'react';
import { MicOff, Lock, CheckCircle2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MicErrorCardProps {
  onRetry: () => void;
}

export function MicErrorCard({ onRetry }: MicErrorCardProps) {
  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white dark:bg-slate-900 rounded-3xl border border-amber-200 dark:border-amber-900/60 shadow-lg text-slate-800 dark:text-slate-100">
      <div className="flex flex-col items-center text-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
          <MicOff className="h-7 w-7" />
        </div>

        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>🎤</span> Microphone Access Needed
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
          Health Access AI needs microphone permission to hear your questions.
        </p>

        <div className="w-full my-2 p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-left">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2 uppercase tracking-wide">
            To enable your microphone:
          </p>
          <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 font-bold text-[10px]">
                1
              </span>
              <span>
                Click the <Lock className="inline h-3.5 w-3.5 text-slate-500 mx-0.5" /> <strong>🔒 icon</strong> in your browser address bar.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 font-bold text-[10px]">
                2
              </span>
              <span>Open <strong>Microphone permissions</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 font-bold text-[10px]">
                3
              </span>
              <span>
                Select <CheckCircle2 className="inline h-3.5 w-3.5 text-emerald-500 mx-0.5" /> <strong>"Allow"</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 font-bold text-[10px]">
                4
              </span>
              <span>Click <strong>Try Again</strong> below.</span>
            </li>
          </ol>
        </div>

        <Button
          size="lg"
          onClick={onRetry}
          className="w-full mt-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-2xl h-12 shadow-sm flex items-center justify-center gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    </div>
  );
}
