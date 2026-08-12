'use client';

import React from 'react';
import { Activity, Heart, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

export type AvatarState = 'ready' | 'connecting' | 'listening' | 'speaking' | 'ended' | 'mic-error';

interface HealthAvatarProps {
  state: AvatarState;
  className?: string;
}

export function HealthAvatar({ state, className }: HealthAvatarProps) {
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isConnecting = state === 'connecting';

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div className="relative flex items-center justify-center">
        {/* Outer subtle aura glow rings */}
        {(isListening || isSpeaking || isConnecting) && (
          <div
            className={cn(
              'absolute inset-0 rounded-full transition-all duration-700 animate-ping opacity-25',
              isListening && 'bg-emerald-400',
              isSpeaking && 'bg-sky-400',
              isConnecting && 'bg-teal-300'
            )}
            style={{ animationDuration: isSpeaking ? '1.5s' : '2.5s' }}
          />
        )}

        {(isListening || isSpeaking) && (
          <div
            className={cn(
              'absolute -inset-3 rounded-full blur-md opacity-30 transition-colors duration-500',
              isListening && 'bg-emerald-500',
              isSpeaking && 'bg-sky-500'
            )}
          />
        )}

        {/* Primary avatar card icon container */}
        <div
          className={cn(
            'relative z-10 flex h-24 w-24 md:h-28 md:w-28 items-center justify-center rounded-3xl border shadow-lg transition-all duration-500',
            isListening && 'border-emerald-300 bg-emerald-50 text-emerald-600 shadow-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400',
            isSpeaking && 'border-sky-300 bg-sky-50 text-sky-600 shadow-sky-100 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-400',
            !isListening && !isSpeaking && 'border-teal-200 bg-teal-50/60 text-teal-600 shadow-teal-50 dark:bg-slate-900/80 dark:border-slate-700 dark:text-teal-400'
          )}
        >
          <div className="flex flex-col items-center gap-1">
            <Stethoscope className="h-10 w-10 md:h-12 md:w-12 transition-transform duration-300 hover:scale-105" />
            <span className="text-[10px] font-semibold tracking-wider uppercase opacity-85">Health AI</span>
          </div>

          {/* Status badge pill overlay */}
          <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-white shadow-xs dark:border-slate-900 dark:bg-slate-800">
            {isListening && <span className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />}
            {isSpeaking && <span className="h-3 w-3 rounded-full bg-sky-500 animate-pulse" />}
            {isConnecting && <Activity className="h-4 w-4 text-teal-500 animate-spin" />}
            {!isListening && !isSpeaking && !isConnecting && (
              <Heart className="h-3.5 w-3.5 fill-teal-500 text-teal-500" />
            )}
          </div>
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Health Access AI
        </h2>
      </div>
    </div>
  );
}
