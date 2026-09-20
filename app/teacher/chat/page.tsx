'use client';

import { useState } from 'react';
import { useChat } from '@/hooks/api/use-chat';
import { ChatSidebar } from '@/modules/chat/components/chat-sidebar';
import { ChatWindow } from '@/modules/chat/components/chat-window';
import { ShieldAlert, MessageSquare, Zap, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { useChatSidebarStore } from '@/store/use-chat-sidebar-store';

export default function TeacherChatPage() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | undefined>(undefined);
  const { conversations, isLoading, unreadCounts } = useChat();
  const { isSidebarOpen } = useChatSidebarStore();

  const selectedConversation = conversations.find(c => c.id === selectedConversationId);

  return (
    <div className="h-[calc(100vh-160px)] flex bg-background border border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl relative transition-all duration-300">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
      </div>

      <div className={cn(
        "w-full border-r border-border/50 relative z-10 transition-all duration-300",
        selectedConversationId ? "hidden md:flex" : "flex",
        isSidebarOpen ? "md:w-80 md:flex" : "md:hidden"
      )}>
        <ChatSidebar 
          conversations={conversations}
          selectedId={selectedConversationId}
          onSelect={setSelectedConversationId}
          isLoading={isLoading}
          unreadCounts={unreadCounts}
        />
      </div>

      <div className={cn(
        "flex-1 flex flex-col relative z-10 min-w-0",
        !selectedConversationId ? "hidden md:flex" : "flex"
      )}>
        {selectedConversationId && selectedConversation ? (
          <div className="flex-1 flex flex-col h-full relative">
             <div className="md:hidden p-4 border-b border-border/50 flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => setSelectedConversationId(undefined)} className="h-8 w-8 rounded-full">
                   <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-[10px] font-black uppercase tracking-widest truncate">{selectedConversation.name}</span>
             </div>
             <ChatWindow conversation={selectedConversation} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
            <div className="h-24 w-24 rounded-[2rem] bg-brand-500/5 border border-brand-500/10 flex items-center justify-center animate-in zoom-in-50 duration-700">
               <MessageSquare className="h-10 w-10 text-brand-500" />
            </div>
            <div className="space-y-2 max-w-sm">
               <h3 className="text-xl font-black uppercase italic tracking-tighter">Handshake <span className="text-brand-500">Matrix</span></h3>
               <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest opacity-60">
                 Select a student handshake or batch node to initialize institutional communication. Encrypted neural links are standing by.
               </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
               <div className="p-4 rounded-2xl bg-muted/50 border border-border/50 flex flex-col items-center gap-2">
                  <Zap className="h-4 w-4 text-brand-500" />
                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 text-center">Real-time Synchronization</span>
               </div>
               <div className="p-4 rounded-2xl bg-muted/50 border border-border/50 flex flex-col items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-brand-500" />
                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 text-center">Institutional Encryption</span>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
