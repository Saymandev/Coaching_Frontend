'use client';

import React, { useEffect } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface IncomingCallModalProps {
  caller: {
    _id: string;
    fullName: string;
    avatarUrl?: string;
  } | null;
  callType?: 'audio' | 'video';
  onAccept: () => void;
  onReject: () => void;
}

export function IncomingCallModal({ caller, callType = 'audio', onAccept, onReject }: IncomingCallModalProps) {
  useEffect(() => {
    if (!caller) return;

    // Use the custom ringtone provided by the user
    const audio = new Audio('/ringtone.mp3');
    audio.loop = true;
    audio.play().catch((err) =>'');

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [caller]);

  if (!caller) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-background/90 border border-brand-500/30 rounded-[3rem] p-8 w-full max-w-sm flex flex-col items-center gap-6 shadow-[0_0_50px_rgba(var(--brand-500-rgb),0.2)] animate-in zoom-in-95 duration-500">

        <div className="relative">
          <div className="absolute inset-0 bg-brand-500/20 blur-2xl rounded-full animate-pulse" />
          <div className="relative h-24 w-24 rounded-full border-4 border-brand-500/50 overflow-hidden flex items-center justify-center bg-muted">
            {caller.avatarUrl ? (
              <img src={caller.avatarUrl} alt={caller.fullName} className="h-full w-full object-cover" />
            ) : (
              <span className="text-3xl font-black uppercase text-brand-700 dark:text-brand-500">{caller.fullName.charAt(0)}</span>
            )}
          </div>
        </div>

        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-brand-700 dark:text-brand-500 mb-2">
             <div className="h-2 w-2 bg-brand-500 rounded-full animate-ping" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">Incoming {callType === 'video' ? 'Video' : 'Audio'} Link</span>
          </div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter truncate max-w-[280px]">
            {caller.fullName}
          </h2>
        </div>

        <div className="flex w-full items-center justify-center gap-6 mt-4">
          <div className="flex flex-col items-center gap-2">
            <Button
              onClick={onReject}
              variant="destructive"
              size="icon"
              className="h-16 w-16 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all hover:scale-110"
            >
              <PhoneOff className="h-7 w-7" />
            </Button>
            <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Reject</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Button
              onClick={onAccept}
              className="h-16 w-16 rounded-full bg-brand-500 hover:bg-brand-400 text-black shadow-[0_0_20px_rgba(var(--brand-500-rgb),0.5)] hover:shadow-[0_0_30px_rgba(var(--brand-500-rgb),0.8)] transition-all hover:scale-110 animate-bounce"
              style={{ animationDuration: '2s' }}
            >
              <Phone className="h-7 w-7" />
            </Button>
            <span className="text-[10px] font-black uppercase text-brand-700 dark:text-brand-500 tracking-widest">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
}
