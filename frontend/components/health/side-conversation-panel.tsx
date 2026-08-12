'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useChat, useSessionContext, useSessionMessages } from '@livekit/components-react';
import { SendHorizontal, MessageSquare, Bot, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';

export function SideConversationPanel() {
  const session = useSessionContext();
  const { messages: sessionMessages } = useSessionMessages(session);
  const { send, chatMessages, isSending } = useChat();

  const [inputMessage, setInputMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Combine or format messages from session & chat
  const allMessages = sessionMessages && sessionMessages.length > 0 ? sessionMessages : chatMessages;

  // Auto-scroll to newest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [allMessages, chatMessages]);

  const handleSend = async () => {
    if (!inputMessage.trim() || isSending) return;
    const textToSend = inputMessage.trim();
    setInputMessage('');

    try {
      if (send) {
        await send(textToSend);
      }
    } catch (err) {
      console.error('Error sending chat message:', err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-h-[550px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl border border-slate-200/90 dark:border-slate-800/90 shadow-xl overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
            <MessageSquare className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">
            Conversation
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
          {allMessages ? allMessages.length : 0} messages
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800"
      >
        {(!allMessages || allMessages.length === 0) ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400 dark:text-slate-500 space-y-2">
            <MessageSquare className="h-8 w-8 opacity-40" />
            <p className="text-xs font-medium">Your conversation will appear here.</p>
            <p className="text-[11px] opacity-70">Speak naturally or type a question below.</p>
          </div>
        ) : (
          allMessages.map((msg, idx) => {
            const isUser = msg.from?.isLocal;
            return (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-2.5 max-w-[88%] text-xs transition-all animate-in fade-in slide-in-from-bottom-2 duration-200',
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                )}
              >
                {/* Avatar Icon */}
                <div
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-2xs',
                    isUser
                      ? 'bg-teal-600 text-white'
                      : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                  )}
                >
                  {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={cn(
                    'p-3 rounded-2xl leading-relaxed text-xs shadow-2xs break-words',
                    isUser
                      ? 'bg-teal-600 text-white rounded-tr-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 rounded-tl-xs'
                  )}
                >
                  <p className="text-[10px] font-bold tracking-wider uppercase mb-1 opacity-75">
                    {isUser ? 'You' : 'Health Access AI'}
                  </p>
                  <p className="whitespace-pre-wrap">{msg.message}</p>

                  {/* Day 7 Human Support Request Card */}
                  {!isUser && msg.message && /CC-\d+/.test(msg.message) && (
                    <div className="mt-2.5 p-2.5 bg-teal-50/90 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 rounded-xl text-[11px] text-teal-900 dark:text-teal-200 space-y-1 animate-in fade-in duration-300">
                      <div className="flex items-center justify-between font-bold text-xs border-b border-teal-200/60 dark:border-teal-800/60 pb-1 mb-1">
                        <span className="flex items-center gap-1">🏥 Human Support Request</span>
                        <span className="bg-teal-600 text-white text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">Status: Open</span>
                      </div>
                      <div className="font-mono text-xs">
                        Reference: <strong className="text-teal-700 dark:text-teal-300">{(msg.message.match(/CC-\d+/) || [])[0]}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Chat Input Bar */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 shadow-2xs focus-within:border-teal-500 dark:focus-within:border-teal-400 transition-colors">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!inputMessage.trim() || isSending}
            className="h-7 w-7 rounded-xl bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 shrink-0 transition-all"
          >
            {isSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <SendHorizontal className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
