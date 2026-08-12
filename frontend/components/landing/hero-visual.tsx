'use client';

import React from 'react';
import { Activity, Heart, Shield, Sparkles, Stethoscope } from 'lucide-react';

export function HeroVisual() {
  return (
    <div className="relative flex items-center justify-center w-full max-w-md mx-auto aspect-square">
      {/* Outer subtle glow blur */}
      <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-teal-400/20 via-sky-400/20 to-emerald-400/20 blur-3xl animate-pulse" />

      {/* Rotating gradient orb ring */}
      <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-teal-200/50 dark:border-teal-800/40 bg-gradient-to-br from-teal-500/10 via-sky-500/10 to-emerald-500/10 backdrop-blur-xs p-6 shadow-2xl shadow-teal-900/5">
        {/* Inner animated ripple */}
        <div className="absolute inset-3 rounded-full border border-sky-400/30 animate-ping" style={{ animationDuration: '3.5s' }} />
        <div className="absolute inset-8 rounded-full border border-teal-300/40" />

        {/* Central Abstract Health AI Emblem */}
        <div className="relative z-10 flex flex-col items-center justify-center w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-tr from-teal-600 via-sky-600 to-teal-500 text-white shadow-xl shadow-teal-600/30">
          <div className="flex items-center justify-center gap-1">
            <Stethoscope className="h-10 w-10 sm:h-12 sm:w-12 text-white drop-shadow-xs" />
          </div>
          <div className="flex items-center gap-1 mt-1 text-[10px] font-bold tracking-widest uppercase text-teal-100">
            <Sparkles className="h-3 w-3" /> Voice AI
          </div>
        </div>
      </div>

      {/* Floating Badge 1: Voice Enabled */}
      <div className="absolute top-4 left-2 sm:left-4 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md backdrop-blur-xs animate-bounce" style={{ animationDuration: '4s' }}>
        <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <Activity className="h-4 w-4" />
        </div>
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Instant AI Voice</span>
      </div>

      {/* Floating Badge 2: Health First */}
      <div className="absolute bottom-6 right-2 sm:right-4 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md backdrop-blur-xs animate-bounce" style={{ animationDuration: '4.5s' }}>
        <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <Heart className="h-4 w-4 fill-emerald-500 text-emerald-500" />
        </div>
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">24/7 Access</span>
      </div>

      {/* Floating Badge 3: Privacy First */}
      <div className="absolute bottom-2 left-6 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
        <Shield className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Simple & Private</span>
      </div>
    </div>
  );
}
