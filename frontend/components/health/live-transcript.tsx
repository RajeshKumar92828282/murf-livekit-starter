'use client';

import React, { useState } from 'react';
import { useSessionContext, useSessionMessages } from '@livekit/components-react';
import { MessageSquare, ChevronDown, ChevronUp, User, Bot } from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

export function LiveTranscript() {
  const session = useSessionContext();
  const { messages } = useSessionMessages(session);
  const [isOpen, setIsOpen] = useState(false);

  if (!messages || messages.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-md mx-auto mt-4 transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2 bg-white/80 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
      >
        <span className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          Conversation Transcript ({messages.length})
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="mt-2 max-h-48 overflow-y-auto p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 scrollbar-thin">
          {messages.map((msg, idx) => {
            const isUser = msg.from?.isLocal;
            return (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-2.5 text-xs p-2.5 rounded-xl',
                  isUser
                    ? 'bg-teal-50/70 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200 ml-4'
                    : 'bg-slate-50 text-slate-800 dark:bg-slate-800/60 dark:text-slate-200 mr-4 border border-slate-100 dark:border-slate-800'
                )}
              >
                <div
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                    isUser
                      ? 'bg-teal-200 text-teal-800 dark:bg-teal-800 dark:text-teal-100'
                      : 'bg-sky-200 text-sky-800 dark:bg-sky-800 dark:text-sky-100'
                  )}
                >
                  {isUser ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[11px] mb-0.5 opacity-80">
                    {isUser ? 'You' : 'Health Access AI'}
                  </p>
                  <p className="leading-relaxed break-words">{msg.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
