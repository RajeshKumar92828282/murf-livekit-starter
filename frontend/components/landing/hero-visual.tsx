'use client';

import React from 'react';
import { Activity, Heart, Shield, Sparkles, Stethoscope } from 'lucide-react';

export function HeroVisual() {
  return (
    <div className="relative flex items-center justify-center w-full max-w-sm sm:max-w-md mx-auto aspect-square p-2">
      {/* Outer subtle glow blur */}
      <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-teal-400/20 via-sky-400/20 to-emerald-400/20 blur-3xl animate-pulse" />

      {/* Rotating gradient orb ring */}
      <div className="relative flex items-center justify-center w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-teal-200/50 dark:border-teal-800/40 bg-gradient-to-br from-teal-500/10 via-sky-500/10 to-emerald-500/10 backdrop-blur-xs p-6 shadow-2xl shadow-teal-900/5">
        {/* Inner animated ripple */}
        <div className="absolute inset-3 rounded-full border border-sky-400/30 animate-ping" style={{ animationDuration: '3.5s' }} />
        <div className="absolute inset-8 rounded-full border border-teal-300/40" />

        {/* Central Abstract Health AI Emblem */}
        <div className="relative z-10 flex flex-col items-center justify-center w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-tr from-teal-600 via-sky-600 to-teal-500 text-white shadow-xl shadow-teal-600/30">
          <div className="flex items-center justify-center gap-1">
            <Stethoscope className="h-9 w-9 sm:h-12 sm:w-12 text-white drop-shadow-xs" />
          </div>
          <div className="flex items-center gap-1 mt-1 text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-teal-100">
            <Sparkles className="h-3 w-3" /> Voice AI
          </div>
        </div>
      </div>

      {/* Floating Badge 1: Voice Enabled */}
      <div className="absolute top-2 left-0 sm:left-2 flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-md backdrop-blur-xs">
        <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </div>
        <span className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">Instant AI Voice</span>
      </div>

      {/* Floating Badge 2: Health First */}
      <div className="absolute bottom-4 right-0 sm:right-2 flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-md backdrop-blur-xs">
        <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-emerald-500 text-emerald-500" />
        </div>
        <span className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">24/7 Access</span>
      </div>

      {/* Floating Badge 3: Privacy First */}
      <div className="absolute bottom-0 left-4 sm:left-6 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-xs">
        <Shield className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300">Simple & Private</span>
      </div>
    </div>
  );
}
