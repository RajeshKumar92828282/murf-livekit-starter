'use client';

import React, { useEffect, useState } from 'react';
import { type LocalAudioTrack, type RemoteAudioTrack } from 'livekit-client';
import { type TrackReferenceOrPlaceholder, useMultibandTrackVolume } from '@livekit/components-react';
import { Volume2, Mic } from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

export interface VoiceVisualizerProps {
  mode: 'listening' | 'speaking';
  audioTrack?: LocalAudioTrack | RemoteAudioTrack | TrackReferenceOrPlaceholder;
  className?: string;
}

export function VoiceVisualizer({ mode, audioTrack, className }: VoiceVisualizerProps) {
  const isListening = mode === 'listening';
  const barCount = 7;

  // Real multiband track volume if audioTrack is provided
  const rawVolumeBands = useMultibandTrackVolume(audioTrack, {
    bands: barCount,
    loPass: 100,
    hiPass: 200,
  });

  // Dynamic fallback pulse state for smooth visuals when silent or track unattached
  const [synthHeights, setSynthHeights] = useState<number[]>([30, 50, 85, 100, 75, 45, 25]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSynthHeights(() =>
        Array.from({ length: barCount }, () => Math.floor(Math.random() * 70) + 30)
      );
    }, 150);

    return () => clearInterval(interval);
  }, [barCount]);

  const hasRealVolume = rawVolumeBands.some((v) => v > 0.05);

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 w-full max-w-sm mx-auto', className)}>
      {/* Status Pill Header */}
      <div
        className={cn(
          'flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-wide transition-colors duration-300 shadow-2xs',
          isListening
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
            : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800'
        )}
      >
        <span
          className={cn(
            'inline-block h-2.5 w-2.5 rounded-full animate-pulse',
            isListening ? 'bg-emerald-500' : 'bg-sky-500'
          )}
        />
        {isListening ? (
          <span className="flex items-center gap-1.5">
            <Mic className="h-3.5 w-3.5" />
            Listening to you
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            <Volume2 className="h-3.5 w-3.5" />
            Health Access AI is speaking
          </span>
        )}
      </div>

      {/* Waveform Bars Container */}
      <div className="flex items-center justify-center gap-1.5 h-16 px-6 py-2 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 backdrop-blur-xs shadow-xs w-full">
        {Array.from({ length: barCount }).map((_, idx) => {
          const rawBand = rawVolumeBands[idx] ?? 0;
          const heightPercent = hasRealVolume
            ? Math.max(15, Math.min(100, Math.round(rawBand * 120)))
            : synthHeights[idx] ?? 40;

          return (
            <div
              key={idx}
              className="flex items-center justify-center h-full w-2.5"
            >
              <div
                className={cn(
                  'w-full rounded-full transition-all duration-150 ease-out',
                  isListening
                    ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                    : 'bg-sky-500 shadow-[0_0_8px_rgba(2,132,199,0.3)]'
                )}
                style={{
                  height: `${heightPercent}%`,
                  minHeight: '12%',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Guidance Subtitle */}
      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
        {isListening ? "Speak naturally. I'm listening." : 'Please listen...'}
      </p>
    </div>
  );
}
