'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { ChatService } from '@/services/chat-service';
import { useChat } from '@/hooks/api/use-chat';
import { ChatSidebar } from '@/modules/chat/components/chat-sidebar';
import { ChatWindow } from '@/modules/chat/components/chat-window';
import { Conversation } from '@/types/chat';
import { useTeachers } from '@/hooks/api/use-teachers';
import { Teacher } from '@/types/teacher';
import { NexusTalkRequestModal } from '@/modules/student/components/nexus-talk-request-modal';
import { 
  MessageSquare, 
  Activity,
  Zap,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/hooks/api/use-session';
import { ShieldX } from 'lucide-react';
import { cn } from '@/lib/utils';

import { useChatSidebarStore } from '@/store/use-chat-sidebar-store';

export default function StudentChatPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // 1. Fetch Conversations (Batches + Accepted DMs)
  const { conversations, isLoading: isConvLoading, unreadCounts } = useChat();

  // 2. Fetch Teachers for the Request Modal
  const { teachers, isLoading: isTeachersLoading } = useTeachers();

  const { user } = useSession();
  const { isSidebarOpen } = useChatSidebarStore();
  const selectedConversation = conversations?.find(c => c.id === selectedId);

  const isRestricted = !!(user?.isChatRestricted && 
                      user.chatRestrictedUntil && 
                      new Date(user.chatRestrictedUntil) > new Date());

  // Map teachers to the format expected by the modal
  const teacherList = teachers?.map((t: Teacher) => ({
    id: t._id,
    fullName: (t.user as any)?.fullName || 'Faculty Member',
    image: (t.user as any)?.image,
    subject: t.specialization?.join(', ') || 'Faculty Specialist'
  })) || [];

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 overflow-hidden">
      {/* Top Protocol Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between px-2 gap-4">
         <div className="flex flex-col">
            <h1 className="text-xl xs:text-2xl md:text-3xl font-black uppercase italic tracking-tighter">Communication <span className="text-brand-500">Matrix</span></h1>
            <p className="text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1 space-x-2 flex items-center">
               <Activity className="h-2.5 w-2.5 md:h-3 md:w-3 text-brand-500" />
               <span>Grid Operational</span>
            </p>
         </div>
         
         <div className="w-full md:w-auto">
            <NexusTalkRequestModal teachers={teacherList} />
         </div>
      </div>

      {isRestricted && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl md:rounded-[2rem] p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-500 mx-2">
           <div className="flex items-center gap-4 md:gap-6">
              <div className="h-10 w-10 md:h-14 md:w-14 rounded-xl md:rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                 <ShieldX className="h-5 w-5 md:h-6 md:w-6 text-red-500" />
              </div>
              <div className="space-y-0.5 md:space-y-1">
                 <h3 className="text-xs md:text-lg font-black uppercase italic tracking-tighter text-red-500">Communications Lockdown</h3>
                 <p className="text-[8px] md:text-[10px] font-bold text-muted-foreground/50 md:text-muted-foreground uppercase tracking-[0.15em] md:tracking-[0.2em]">
                   Outgoing transmissions are currently suspended.
                 </p>
              </div>
           </div>
           <Badge variant="outline" className="border-red-500/20 text-red-500 text-[8px] font-black uppercase tracking-widest px-4 py-1 h-auto">Access Denied</Badge>
        </div>
      )}

      <div className="flex-1 flex rounded-[3rem] overflow-hidden border border-border/50 bg-background/20 backdrop-blur-3xl shadow-2xl transition-all duration-300">
        {/* Sidebar BATCH */}
        <div className={cn(
          "w-full border-r border-border/50 transition-all duration-300",
          selectedId ? "hidden md:flex" : "flex",
          isSidebarOpen ? "md:w-80 md:flex" : "md:hidden"
        )}>
          <ChatSidebar 
            conversations={conversations || []} 
            selectedId={selectedId || undefined} 
            onSelect={setSelectedId} 
            isLoading={isConvLoading} 
            unreadCounts={unreadCounts}
          />
        </div>

        {/* Message BATCH */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0",
          !selectedId ? "hidden md:flex" : "flex"
        )}>
          {selectedId && selectedConversation ? (
            <div className="flex-1 flex flex-col h-full relative">
               <div className="md:hidden p-4 border-b border-border/50 flex items-center gap-3">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedId(null)} className="h-8 w-8 rounded-full">
                     <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-[10px] font-black uppercase tracking-widest truncate">{selectedConversation.name}</span>
               </div>
               <ChatWindow conversation={selectedConversation} />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center relative overflow-hidden bg-background">
            {/* HUD Background Decoration */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500 rounded-full blur-[150px]" />
            </div>

            <div className="relative z-10 space-y-8 animate-in fade-in zoom-in duration-700">
              <div className="h-32 w-32 rounded-[2.5rem] bg-brand-500/5 border border-brand-500/10 flex items-center justify-center mx-auto group hover:scale-110 transition-all cursor-pointer">
                <div className="relative">
                   <MessageSquare className="h-14 w-14 text-brand-500/20 group-hover:text-brand-500 transition-all" />
                   <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-brand-500 flex items-center justify-center animate-bounce">
                      <Zap className="h-3 w-3 text-black" />
                   </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h2 className="text-3xl font-black uppercase italic tracking-tighter">Grid <span className="text-brand-500">Synchronization</span> Needed</h2>
                <p className="max-w-md text-[11px] font-bold text-muted-foreground uppercase tracking-[0.25em] leading-relaxed mx-auto opacity-60">
                  Select a Batch Channel or initialize a Quantum Signal to establish a specialized communication link with institutional faculty.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-8 pt-8 max-w-lg mx-auto">
                 <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center border border-border/50">
                       <Activity className="h-4 w-4 text-brand-500/40" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Real-time Hook</span>
                 </div>
                 <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center border border-border/50">
                       <Zap className="h-4 w-4 text-brand-500/40" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">100ms Latency</span>
                 </div>
                 <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center border border-border/50">
                       <ShieldAlert className="h-4 w-4 text-brand-500/40" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Secure Tunnel</span>
                 </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
