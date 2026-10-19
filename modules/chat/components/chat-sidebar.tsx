'use client';

import { useState } from 'react';
import { Conversation } from '@/types/chat';
import { useSocket } from '@/providers/socket-provider';
import { cn } from '@/lib/utils';
import {
  Search,
  Hash,
  MessageSquare,
  Users,
  BookOpen,
  Circle,
  UserPlus,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/hooks/api/use-session';
import { PeerRecruitModal } from './peer-recruit-modal';
import { PendingRequests } from './pending-requests';
import { NexusTalkRequestModal } from '../../student/components/nexus-talk-request-modal';
import { AdminInitChatModal } from './admin-init-chat-modal';
import { CreateStudyGroupModal } from './create-study-group-modal';

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedId?: string;
  onSelect: (id: string) => void;
  isLoading: boolean;
  teachers?: any[];
  surveillanceTargetId?: string;
  setSurveillanceTargetId?: (id: string | undefined) => void;
  unreadCounts?: Record<string, number>;
}

export const ChatSidebar = ({
  conversations,
  selectedId,
  onSelect,
  isLoading,
  teachers = [],
  surveillanceTargetId,
  setSurveillanceTargetId,
  unreadCounts = {}
}: ChatSidebarProps) => {
  const { user } = useSession();
  const { isUserOnline } = useSocket();
  const [isRecruitOpen, setIsRecruitOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);

  // Extract all target IDs we already have active chats with
  const activeTargetIds = conversations
    .filter(c => c.type === 'DIRECT')
    .map(c => (c as any).target?._id || (c as any).targetId)
    .filter(Boolean);

  const getIcon = (type: string) => {
    switch (type) {
      case 'BATCH': return <Users className="h-4 w-4" />;
      case 'COURSE': return <BookOpen className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <div className="w-full border-r border-border dark:border-border/50 bg-background/40 backdrop-blur-3xl flex flex-col overflow-hidden">
      {/* Search HUD */}
      <div className="p-4 md:p-6 pb-2 space-y-3">
        {(user?.role === 'student' || user?.role === 'teacher' || user?.role === 'admin') && (
          <div className="flex flex-col gap-3">
            {user?.role === 'student' && (
              <NexusTalkRequestModal
                teachers={teachers}
                activeTargetIds={activeTargetIds}
              />
            )}
            <Button
              onClick={() => setIsRecruitOpen(true)}
              className="w-full bg-muted/50 hover:bg-muted text-foreground font-black uppercase tracking-[0.2em] h-12 rounded-2xl gap-3 border border-border dark:border-border/50 italic text-[10px]"
            >
              <UserPlus className="h-4 w-4" />
              {user?.role === 'student' ? 'ADD STUDENT' : 'Initialize Handshake'}
            </Button>
            {user?.role === 'student' && (
              <Button onClick={() => setIsCreateGroupOpen(true)} variant="outline" className="w-full border-border dark:border-border/50 font-black text-[10px] uppercase tracking-[0.16em]">
                <Users className="mr-2 h-4 w-4" /> Create study group
              </Button>
            )}
          </div>
        )}

        {user?.role === 'admin' && (
          <div className="flex flex-col gap-3">
             <AdminInitChatModal onSelectUser={onSelect} />

             {surveillanceTargetId ? (
                <Button
                  onClick={() => setSurveillanceTargetId?.(undefined)}
                  variant="destructive"
                  className="w-full font-black uppercase tracking-[0.2em] h-12 rounded-2xl gap-3 italic text-[10px]"
                >
                  Stop Surveillance
                </Button>
             ) : (
                <AdminInitChatModal
                  onSelectUser={(id) => {
                     // Since AdminInitChatModal returns 'DIRECT-id1-id2', we need to just extract id2.
                     // But we can modify it or just parse the TargetId out of it.
                     const parts = id.split('-');
                     setSurveillanceTargetId?.(parts[2]); // Admin is parts[1], Target is parts[2]
                  }}
                  buttonText="Surveillance Mode"
                  icon={<ShieldAlert className="h-4 w-4" />}
                  mode="surveillance"
                />
             )}
          </div>
        )}
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
          <input
            placeholder="FILTER COMMUNICATION..."
            className="w-full bg-muted/50 border border-border focus:border-brand-500/40 rounded-2xl h-12 pl-12 pr-6 outline-none transition-all text-[9px] font-black tracking-widest placeholder:text-muted-foreground/30"
          />
        </div>
      </div>

      <PeerRecruitModal
        isOpen={isRecruitOpen}
        onClose={() => setIsRecruitOpen(false)}
        activeTargetIds={activeTargetIds}
      />
      <CreateStudyGroupModal
        conversations={conversations}
        open={isCreateGroupOpen}
        onOpenChange={setIsCreateGroupOpen}
        onCreated={onSelect}
      />

      {/* Conversation Matrix */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
        <div className="px-2 mb-4">
           <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/60">Active Communication Channels</span>
        </div>

        {/* Pending Requests Intelligence */}
        <PendingRequests />

        {isLoading ? (
           Array(5).fill(0).map((_, i) => (
             <div key={i} className="h-16 rounded-2xl bg-muted/50 border border-border dark:border-border/50 animate-pulse" />
           ))
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={cn(
                "w-full p-4 rounded-2xl border transition-all flex items-center gap-4 group text-left",
                selectedId === conv.id
                  ? "bg-brand-500 border-brand-500 text-black shadow-lg shadow-brand-500/20"
                  : "bg-muted/50 border-border dark:border-border/50 text-muted-foreground hover:bg-muted/50 hover:border-border"
              )}
            >
              <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                selectedId === conv.id ? "bg-background/20" : "bg-muted/50"
              )}>
                {getIcon(conv.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                   <div className="flex items-center gap-2">
                     <span className={cn(
                       "text-xs font-black uppercase tracking-widest truncate",
                       selectedId === conv.id ? "text-black" : "text-foreground"
                     )}>
                       {conv.name}
                     </span>
                     {conv.type === 'DIRECT' && (conv as any).targetUser && isUserOnline((conv as any).targetUser._id || (conv as any).targetUser) && (
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" title="Online" />
                     )}
                   </div>
                   {unreadCounts[conv.id] > 0 ? (
                      <span className="bg-brand-500 text-black text-[9px] font-black h-4 px-1.5 min-w-4 rounded-full flex items-center justify-center">
                        {unreadCounts[conv.id]}
                      </span>
                   ) : (
                      <Circle className={cn(
                        "h-2 w-2 fill-brand-500 text-brand-700 dark:text-brand-500 opacity-0 transition-opacity",
                        selectedId === conv.id && "opacity-100"
                      )} />
                   )}
                </div>
                {conv.lastMessage && (
                   <p className={cn(
                     "text-[9px] font-bold uppercase truncate mt-0.5",
                     selectedId === conv.id ? "text-black/60" : "text-muted-foreground dark:text-muted-foreground/60"
                   )}>
                     {conv.lastMessage.content}
                   </p>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
