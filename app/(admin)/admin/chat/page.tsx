'use client';

import { useState } from 'react';
import { ChatSidebar } from '@/modules/chat/components/chat-sidebar';
import { ChatWindow } from '@/modules/chat/components/chat-window';
import { useChat } from '@/hooks/api/use-chat';
import { 
  MessageSquare, 
  Zap, 
  Activity,
  ShieldAlert,
  Search,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';

import { useChatSidebarStore } from '@/store/use-chat-sidebar-store';

export default function ChatPage() {
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [surveillanceTargetId, setSurveillanceTargetId] = useState<string | undefined>(undefined);

  const { conversations, isLoading, unreadCounts } = useChat(selectedId, surveillanceTargetId);
  const { isSidebarOpen } = useChatSidebarStore();

  const selectedConversation = conversations?.find(c => c.id === selectedId) || 
    conversations?.find(c => (c as any).roomId === selectedId);

  return (
    <div className="h-[calc(100vh-140px)] flex bg-background border border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl relative transition-all duration-300">
      {/* Sidebar BATCH */}
      <div className={cn(
        "w-full bg-background/40 backdrop-blur-3xl shrink-0 z-10 relative border-r border-border/50 transition-all duration-300",
        selectedId ? "hidden md:flex" : "flex",
        isSidebarOpen ? "md:w-80 md:flex" : "md:hidden"
      )}>
        <ChatSidebar 
          conversations={conversations || []} 
          selectedId={selectedId} 
          onSelect={(id) => setSelectedId(id)}
          isLoading={isLoading}
          surveillanceTargetId={surveillanceTargetId}
          setSurveillanceTargetId={setSurveillanceTargetId}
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
                <Button variant="ghost" size="icon" onClick={() => setSelectedId(undefined)} className="h-8 w-8 rounded-full">
                   <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-[10px] font-black uppercase tracking-widest truncate">{selectedConversation.name}</span>
             </div>
             <ChatWindow conversation={selectedConversation} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
            {/* HUD Background Decoration */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="h-24 w-24 rounded-[2rem] bg-brand-500/5 border border-brand-500/10 flex items-center justify-center mx-auto group hover:scale-110 transition-transform cursor-pointer">
                <MessageSquare className="h-10 w-10 text-brand-500 opacity-20 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-black uppercase italic tracking-tighter italic">Messaging <span className="text-brand-500">Idle</span></h2>
                <p className="max-w-md text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] leading-relaxed mx-auto">
                  Initialize a communication link by selecting a target cohort or curriculum channel from the STUDENT LIST.
                </p>
              </div>

              <div className="flex items-center justify-center gap-8 pt-8">
                 <div className="flex flex-col items-center gap-2">
                    <Activity className="h-4 w-4 text-brand-500/40" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Real-time Sync</span>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <Zap className="h-4 w-4 text-brand-500/40" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Latency Completed</span>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-brand-500/40" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Encrypted Tunnel</span>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
