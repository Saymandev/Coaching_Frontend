'use client';

import { useState } from 'react';
import { useChat } from '@/hooks/api/use-chat';
import { ChatSidebar } from '@/modules/chat/components/chat-sidebar';
import { ChatWindow } from '@/modules/chat/components/chat-window';
import { useTeachers } from '@/hooks/api/use-teachers';
import { NexusTalkRequestModal } from '@/modules/student/components/nexus-talk-request-modal';
import { 
  Activity,
  Zap,
  ShieldAlert,
  ShieldX
} from 'lucide-react';
import { useSession } from '@/hooks/api/use-session';

export default function ChatPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { user } = useSession();

  const isRestricted = !!(user?.isChatRestricted && 
                      user.chatRestrictedUntil && 
                      new Date(user.chatRestrictedUntil) > new Date());
  
  // 1. Fetch Conversations (Batches + Accepted DMs)
  const { conversations, isConnected, isLoading } = useChat(selectedId || undefined);

  // 2. Fetch Teachers for the Request Modal
  const { teachers } = useTeachers();
  const teacherList = teachers?.map(t => ({
    id: t._id,
    fullName: (t.user as any)?.fullName || 'Faculty Member',
    image: (t.user as any)?.image,
    subject: t.specialization?.join(', ') || 'Faculty Specialist'
  })) || [];

  const selectedConversation = conversations.find(c => c.id === selectedId);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 animate-in fade-in duration-700">
      {/* Top Protocol Header */}
      <div className="flex items-center justify-between px-2">
         <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase italic tracking-tighter text-white">Nexus <span className="text-emerald-500">Matrix</span></h1>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1 space-x-2 flex items-center">
               <Activity className={isConnected ? "h-3 w-3 text-emerald-500 animate-pulse" : "h-3 w-3 text-red-500"} />
               <span>{isConnected ? 'Institutional Signal Grid Operational' : 'Link Interrupted'}</span>
            </p>
         </div>
         
         <NexusTalkRequestModal teachers={teacherList} />
      </div>

      {isRestricted && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-[2rem] p-6 flex items-center justify-between mb-6 animate-in slide-in-from-top-4 duration-500">
           <div className="flex items-center gap-6">
              <div className="h-14 w-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                 <ShieldX className="h-6 w-6 text-red-500" />
              </div>
              <div className="space-y-1">
                 <h3 className="text-lg font-black uppercase italic tracking-tighter text-red-500">Curriculum Signal Lockdown</h3>
                 <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.2em]">
                   Your communication link within the Course Matrix has been modulated. Outgoing transmissions are suspended.
                 </p>
              </div>
           </div>
           <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-red-500/60">Status: Restricted</span>
              <span className="text-xs font-black text-white uppercase italic">Access Denied</span>
           </div>
        </div>
      )}

      <div className="flex-1 flex rounded-[3rem] overflow-hidden border border-white/5 bg-black/20 backdrop-blur-3xl shadow-2xl">
        {/* Sidebar Sector */}
        <ChatSidebar 
          conversations={conversations} 
          selectedId={selectedId || undefined} 
          onSelect={setSelectedId} 
          isLoading={isLoading} 
        />

        {/* Message Sector */}
        {selectedId && selectedConversation ? (
          <ChatWindow conversation={selectedConversation} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center relative overflow-hidden bg-[#050505]">
            {/* HUD Background Decoration */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500 rounded-full blur-[150px]" />
            </div>

            <div className="relative z-10 space-y-8">
              <div className="h-32 w-32 rounded-[2.5rem] bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center mx-auto group">
                <div className="relative">
                   <Zap className="h-14 w-14 text-emerald-500 animate-pulse" />
                </div>
              </div>
              
              <div className="space-y-4">
                <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white">Grid <span className="text-emerald-500">Synchronization</span> Needed</h2>
                <p className="max-w-md text-[11px] font-bold text-muted-foreground uppercase tracking-[0.25em] leading-relaxed mx-auto opacity-60">
                  Select a Batch Channel or initialize a Quantum Signal to establish a specialized communication link with institutional faculty.
                </p>
              </div>

              <div className="flex items-center justify-center gap-8 pt-8 max-w-lg mx-auto opacity-30">
                 <ShieldAlert className="h-8 w-8" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intelligence matrix idle.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
