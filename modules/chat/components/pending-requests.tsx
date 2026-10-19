'use client';

import { useTalkRequests } from '@/hooks/api/use-talk-requests';
import { Button } from '@/components/ui/button';
import { Check, X, UserPlus, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';

export function PendingRequests() {
  const { incoming, handleHandshake, isHandling, isLoading } = useTalkRequests();

  if (isLoading || incoming.length === 0) return null;

  return (
    <div className="space-y-3 mb-6 animate-in slide-in-from-top-4 duration-500">
      <div className="px-2 flex items-center gap-2">
         <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
         <span className="text-[9px] font-black uppercase tracking-[0.3em] text-amber-700 dark:text-amber-500">Pending Handshakes ({incoming.length})</span>
      </div>

      <div className="space-y-2">
        {incoming.map((request: any) => (
          <div
            key={request._id}
            className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-center justify-between group hover:bg-amber-500/10 transition-all"
          >
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8 border border-amber-500/20">
                <AvatarImage src={request.student?.avatarUrl} />
                <AvatarFallback className="bg-amber-500/10 text-amber-700 dark:text-amber-500 font-black text-[10px]">
                  {request.student?.fullName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-tight truncate max-w-[120px]">
                  {request.student?.fullName}
                </span>
                <span className="text-[8px] font-bold text-amber-700 dark:text-amber-500/60 uppercase tracking-widest">
                  Signal Received
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                size="icon"
                onClick={() => handleHandshake({ id: request._id, action: 'accepted' })}
                disabled={isHandling}
                className="h-7 w-7 rounded-lg bg-brand-500 hover:bg-brand-600 text-black shadow-lg shadow-brand-500/20"
              >
                {isHandling ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              </Button>
              <Button
                size="icon"
                onClick={() => handleHandshake({ id: request._id, action: 'rejected' })}
                disabled={isHandling}
                className="h-7 w-7 rounded-lg bg-muted/50 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 border border-border"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
