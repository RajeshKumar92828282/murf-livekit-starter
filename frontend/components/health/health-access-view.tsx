'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ConnectionState } from 'livekit-client';
import { useAgent, useSessionContext, useRoomContext, useVoiceAssistant, useConnectionState } from '@livekit/components-react';
import { PhoneOff, RotateCcw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LandingPage } from '@/components/landing/landing-page';
import { HealthAvatar } from './health-avatar';
import { VoiceVisualizer } from './voice-visualizer';
import { MicErrorCard } from './mic-error-card';
import { SideConversationPanel } from './side-conversation-panel';
import { HealthDisclaimer } from '@/components/landing/health-disclaimer';
import { cn } from '@/lib/shadcn/utils';

export type AppState =
  | 'landing'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'ended'
  | 'mic-error';

export function HealthAccessView() {
  const session = useSessionContext();
  const room = useRoomContext();
  const agent = useAgent();
  const voiceAssistant = useVoiceAssistant();
  const connectionState = useConnectionState();

  const [appState, setAppState] = useState<AppState>('landing');
  const [isConnectingAttempt, setIsConnectingAttempt] = useState(false);

  const isConnecting = connectionState === ConnectionState.Connecting;

  // Sync LiveKit connection & agent states into our AppState model
  useEffect(() => {
    if (appState === 'mic-error' || appState === 'landing' || appState === 'ended') return;

    if (isConnecting) {
      setAppState('connecting');
      return;
    }

    if (session.isConnected) {
      setIsConnectingAttempt(false);
      // Determine if AI is speaking or user is listening
      if (agent.state === 'speaking' || voiceAssistant.state === 'speaking') {
        setAppState('speaking');
      } else {
        setAppState('listening');
      }
    }
  }, [session.isConnected, isConnecting, agent.state, voiceAssistant.state, appState]);

  // Handle Start Conversation click from Landing Page
  const handleStartCall = useCallback(async () => {
    if (isConnectingAttempt || isConnecting || session.isConnected) return;

    setIsConnectingAttempt(true);
    setAppState('connecting');

    try {
      // Check mic permission directly before joining room
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((track) => track.stop());
        } catch (micErr: any) {
          console.error('Microphone access denied:', micErr);
          setIsConnectingAttempt(false);
          setAppState('mic-error');
          return;
        }
      }

      await session.start({
        tracks: {
          microphone: {
            enabled: true,
            publishOptions: { preConnectBuffer: false },
          },
        },
      });
    } catch (err: any) {
      console.error('Error starting voice call:', err);
      setIsConnectingAttempt(false);
      if (
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError' ||
        err?.name === 'NotFoundError' ||
        err?.message?.includes('Permission denied') ||
        err?.message?.includes('microphone')
      ) {
        setAppState('mic-error');
      } else {
        setAppState('landing');
      }
    }
  }, [session, isConnectingAttempt, isConnecting]);

  // Handle End Call action
  const handleEndCall = useCallback(() => {
    try {
      session.end();
    } catch (e) {
      console.error('Error ending session:', e);
    }
    setIsConnectingAttempt(false);
    setAppState('ended');
  }, [session]);

  // Handle Start Again action (returns user to original Landing Page)
  const handleStartAgain = useCallback(() => {
    setIsConnectingAttempt(false);
    setAppState('landing');
  }, []);

  // 1. STATE: LANDING PAGE
  if (appState === 'landing') {
    return <LandingPage onStartConversation={handleStartCall} />;
  }

  const isCallActive = appState === 'listening' || appState === 'speaking';

  return (
    <div className="flex flex-col items-center justify-between min-h-screen w-full px-4 py-6 md:py-10 bg-linear-to-b from-slate-50 via-teal-50/20 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      {/* Top Header */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between px-2 mb-4">
        <button
          onClick={handleStartAgain}
          className="text-xs font-semibold text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors"
        >
          ← Back to Home
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
            Health Access AI
          </span>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="w-full max-w-5xl mx-auto flex-1 flex flex-col items-center justify-center my-auto">
        {isCallActive ? (
          /* ACTIVE CALL SCREEN: TWO COLUMN DESKTOP / STACKED MOBILE */
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-in fade-in duration-300">
            {/* Left Column: Voice Hero Area */}
            <div className="lg:col-span-6 flex flex-col items-center justify-between bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/90 p-6 md:p-8 shadow-xl shadow-teal-900/5">
              <div className="w-full flex flex-col items-center text-center gap-6 my-auto">
                <HealthAvatar state={appState} />

                <VoiceVisualizer mode={appState} audioTrack={voiceAssistant.audioTrack} />

                {/* End Call Button */}
                <Button
                  size="lg"
                  onClick={handleEndCall}
                  className="w-full max-w-xs h-12 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md hover:shadow-rose-600/20 transition-all flex items-center justify-center gap-2 mt-4 active:scale-98"
                >
                  <PhoneOff className="h-4 w-4" />
                  End Call
                </Button>
              </div>
            </div>

            {/* Right Column: Side Conversation Panel */}
            <div className="lg:col-span-6 h-full min-h-[480px]">
              <SideConversationPanel />
            </div>
          </div>
        ) : (
          /* SINGLE CARD FOR CONNECTING, ENDED, MIC ERROR */
          <div className="w-full max-w-lg mx-auto bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/90 p-6 md:p-8 shadow-xl shadow-teal-900/5 transition-all duration-300">
            {/* STATE: MIC ERROR */}
            {appState === 'mic-error' && (
              <MicErrorCard onRetry={handleStartCall} />
            )}

            {/* STATE: CONNECTING */}
            {appState === 'connecting' && (
              <div className="flex flex-col items-center text-center gap-6 py-4 animate-in fade-in zoom-in-95 duration-500">
                <HealthAvatar state="connecting" />

                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-teal-600 dark:text-teal-400 font-bold text-lg">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Connecting...</span>
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Connecting you to your voice assistant.
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Please wait...
                  </p>
                </div>

                <div className="w-full max-w-xs h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center gap-2 text-slate-400 text-sm font-medium">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing audio room...
                </div>
              </div>
            )}

            {/* STATE: CALL ENDED */}
            {appState === 'ended' && (
              <div className="flex flex-col items-center text-center gap-6 py-6 animate-in fade-in duration-300">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  <PhoneOff className="h-8 w-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Conversation ended
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                    Thank you for using Health Access AI.
                  </p>
                </div>

                <Button
                  size="lg"
                  onClick={handleStartAgain}
                  className="w-full max-w-xs h-13 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 active:scale-98"
                >
                  <RotateCcw className="h-5 w-5" />
                  Start Again
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer Disclaimer */}
      <HealthDisclaimer />
    </div>
  );
}
