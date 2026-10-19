'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/hooks/api/use-chat';
import { useSession } from '@/hooks/api/use-session';
import { ChatMessage, Conversation } from '@/types/chat';
import { useSocket } from '@/providers/socket-provider';
import { cn } from '@/lib/utils';
import {
  Send,
  Smile,
  Paperclip,
  ShieldCheck,
  Zap,
  MoreVertical,
  Loader2,
  FileIcon,
  ExternalLink,
  Mic,
  Play,
  Pause,
  ChevronLeft,
  Phone,
  Video,
  Square,
  Search,
  X,
  Reply,
  PhoneMissed,
  PhoneCall
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";

import { ChatRestrictionModal } from './chat-restriction-modal';
import { ShieldX } from 'lucide-react';
import { AudioCallWidget } from './audio-call-widget';
import { ChatAttachment } from './chat-attachment';
import { useChatSidebarStore } from '@/store/use-chat-sidebar-store';

interface ChatWindowProps {
  conversation: Conversation;
  onBack?: () => void;
}

export const ChatWindow = ({ conversation, onBack }: ChatWindowProps) => {
  const { user } = useSession();
  const { toggleSidebar } = useChatSidebarStore();
  const [inputText, setInputText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showEmojis, setShowEmojis] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const olderScrollRef = useRef<{ room: string; height: number; top: number; oldest?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toast } = useToast();
  const { messages, participants, typingUsers, sendMessage, sendTyping, isConnected, addReaction, deleteMessage, loadOlder, hasOlderMessages, isLoadingOlder } = useChat(conversation.id);
  const { socket } = useSocket();

  useEffect(() => {
    return () => {
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
      sendTyping(false);
    };
  }, [conversation.id, sendTyping]);

  // Call State
  const [callData, setCallData] = useState<{ token: string; url: string; callType: 'audio' | 'video' } | null>(null);
  const [isCalling, setIsCalling] = useState(false);

  // Phase 2 State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ChatMessage[]>([]);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);

  // Mention Logic
  const [mentionSearch, setMentionSearch] = useState<string | null>(null);
  const [mentionIndex, setMentionIndex] = useState<number>(-1);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  const mentionDropdownRef = useRef<HTMLDivElement>(null);

  const filteredParticipants = mentionSearch !== null
    ? participants.filter((p: any) =>
        p.fullName.toLowerCase().includes(mentionSearch.toLowerCase()) &&
        p._id !== user?.id
      )
    : [];

  // Restriction UI State
  const [restrictionTarget, setRestrictionTarget] = useState<{ id: string; name: string } | null>(null);
  const [remainingTime, setRemainingTime] = useState<string>('');

  const isAdminOrTeacher = user?.role === 'admin' || user?.role === 'teacher';

  // Dynamic Restriction Check
  // Dynamic Restriction Check: Global or Peer-level
  const isGlobalRestricted = !!(user?.isChatRestricted &&
                      user.chatRestrictedUntil &&
                      new Date(user.chatRestrictedUntil) > new Date());

  const isPeerRestricted = !!(conversation as any).isRestrictedByTarget;
  const isRestricted = isGlobalRestricted || isPeerRestricted;

  useEffect(() => {
    if (!isRestricted) return;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const until = new Date(user!.chatRestrictedUntil!).getTime();
      const diff = until - now;

      if (diff <= 0) {
        setRemainingTime('Expiring...');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      let parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      if (minutes > 0) parts.push(`${minutes}m`);
      if (seconds > 0 && days === 0) parts.push(`${seconds}s`);

      setRemainingTime(parts.join(' ') || 'Seconds remaining');
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [isRestricted, user?.chatRestrictedUntil]);

  const restrictionInfo = isRestricted ? {
    until: user!.chatRestrictedUntil
      ? new Date(user!.chatRestrictedUntil).getTime() > Date.now() + 90 * 365 * 24 * 60 * 60 * 1000
        ? 'Permanent'
        : new Date(user!.chatRestrictedUntil).toLocaleString()
      : 'Active',
    remaining: remainingTime,
    reason: user!.chatRestrictionReason || 'Administrative modulation'
  } : null;

  const commonEmojis = ['😊', '😂', '🔥', '🔥', '👍', '❤️', '🙌', '💯', '🚀', '💡', '✅', '❌'];

  useEffect(() => {
    if (scrollRef.current) {
      const anchor = olderScrollRef.current;
      if (anchor?.room === conversation.id) {
        // New messages can arrive while the older page is loading. Consume
        // the anchor only when the oldest message actually changes.
        if (anchor.oldest === messages[0]?._id) return;
        scrollRef.current.scrollTop = anchor.top + scrollRef.current.scrollHeight - anchor.height;
        olderScrollRef.current = null;
      } else {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }
  }, [messages, searchResults, isSearchOpen, conversation.id]);

  useEffect(() => {
    if (searchQuery.length >= 3) {
      const delay = setTimeout(async () => {
        try {
          const { data } = await api.get(`/chat/search/${conversation.id}?q=${searchQuery}`);
          setSearchResults(data);
        } catch (e) {
          console.error('Search failed', e);
        }
      }, 500);
      return () => clearTimeout(delay);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, conversation.id]);

  const initiateCall = async (type: 'audio' | 'video' = 'audio') => {
    try {
      setIsCalling(true);
      sessionStorage.setItem('active_call_room', conversation.id);
      const { data } = await api.get(`/chat/call/token?room=${conversation.id}`);

      // Notify the receiver
      if (socket) {
         socket.emit('call-initiate', { roomId: conversation.id, callType: type });
      }

      setCallData({ token: data.token, url: data.url, callType: type } as any);
    } catch (error: any) {
      sessionStorage.removeItem('active_call_room');
      toast({ variant: 'destructive', title: 'Connection Failed', description: error.response?.data?.message || 'Could not establish secure WebRTC link.' });
    } finally {
      setIsCalling(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mime = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mime });
        const file = new File([audioBlob], `voice_${Date.now()}`, { type: mime });

        try {
          setIsUploading(true);
          const formData = new FormData();
          formData.append('file', file);

          const { data } = await api.post(`/chat/attachments?roomId=${encodeURIComponent(conversation.id)}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });

          if (!await sendMessage('Voice Message', 'voice', data.url)) throw new Error('Voice message was not confirmed');
          setIsUploading(false);
        } catch (error) {
          toast({ variant: "destructive", title: "Transmission Failed", description: "Could not send voice data." });
          setIsUploading(false);
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      toast({ variant: "destructive", title: "Mic Access Denied", description: "Please enable microphone permissions." });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const handleSend = async () => {
    if (sendingRef.current) return;
    if (!inputText.trim()) return;

    // Extract mention IDs from participants by matching @FullName
    const mentionIds: string[] = [];
    participants.forEach((p: any) => {
      if (inputText.includes(`@${p.fullName}`)) {
        mentionIds.push(p._id);
      }
    });

    sendingRef.current = true;
    setIsSending(true);
    const sentText = inputText;
    try {
      if (!await sendMessage(sentText, 'text', undefined, mentionIds, replyingTo?._id)) return;
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
    setInputText(current => current === sentText ? '' : current);
    if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = null;
    sendTyping(false);
    setMentionSearch(null);
    setReplyingTo(null);
  };

  const selectMention = (participant: any) => {
    if (mentionIndex === -1) return;

    const before = inputText.substring(0, mentionIndex);
    const after = inputText.substring(mentionIndex + (mentionSearch?.length || 0) + 1);

    // We use a specific format for mentions: @[FullName](userId)
    const mentionText = ` @${participant.fullName} `;
    setInputText(before + mentionText + after);
    setMentionSearch(null);
    setMentionIndex(-1);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputText(value);

    if (!value.trim()) {
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
      sendTyping(false);
    } else {
      // Start once and stop shortly after the final keystroke. This prevents
      // one Socket.IO event per key press while preserving a responsive UI.
      if (!typingStopTimerRef.current) sendTyping(true);
      if (typingStopTimerRef.current) clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = setTimeout(() => {
        sendTyping(false);
        typingStopTimerRef.current = null;
      }, 1500);
    }

    const cursorPosition = e.target.selectionStart;
    const lastAt = value.lastIndexOf('@', cursorPosition - 1);

    if (lastAt !== -1) {
      const textAfterAt = value.substring(lastAt + 1, cursorPosition);
      // Check if there's a space between @ and cursor
      if (!textAfterAt.includes(' ')) {
        setMentionSearch(textAfterAt);
        setMentionIndex(lastAt);
        setSelectedMentionIndex(0);
      } else {
        setMentionSearch(null);
      }
    } else {
      setMentionSearch(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File too large', description: 'Chat files must be 10 MB or smaller.' });
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post(`/chat/attachments?roomId=${encodeURIComponent(conversation.id)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const fileUrl = data.url;
      const type = data.kind;

      if (!await sendMessage(file.name, type, fileUrl)) throw new Error('Attachment message was not confirmed');
      setIsUploading(false);

      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('File upload failed:', error);
      setIsUploading(false);
      toast({
        variant: "destructive",
        title: "Link Failed",
        description: "Failed to transmit asset through the matrix."
      });
    }
  };

  const handleToggleRestriction = async (userId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/user/${userId}/chat-restriction`);
      toast({
        title: currentStatus ? "Access Restored" : "Access Modulated",
        description: currentStatus ? "User communications normalized." : "User has been restricted from the matrix.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Protocol Failure",
        description: "Could not execute modulation command."
      });
    }
  };

  const addEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
    setShowEmojis(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (mentionSearch !== null && filteredParticipants.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedMentionIndex(prev => (prev + 1) % filteredParticipants.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedMentionIndex(prev => (prev - 1 + filteredParticipants.length) % filteredParticipants.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        selectMention(filteredParticipants[selectedMentionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        setMentionSearch(null);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessageContent = (content: string, isMe: boolean) => {
    // Simple regex to match @Name or @Full Name
    const mentionRegex = /(@[\w\s]+?)(?=\s|$)/g;
    const parts = content.split(mentionRegex);

    return (
      <p className="text-xs font-bold leading-relaxed whitespace-pre-wrap">
        {parts.map((part, i) => {
          if (part && part.startsWith('@')) {
            return (
              <span
                key={i}
                className={cn(
                  "px-1.5 py-0.5 rounded-md font-black italic",
                  isMe ? "bg-background/20 text-black" : "bg-brand-500/10 text-brand-700 dark:text-brand-500"
                )}
              >
                {part}
              </span>
            );
          }
          return part;
        })}
      </p>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-background relative overflow-hidden">
      {/* HUD Background Decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
         <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
      </div>

      {/* Channel Header */}
      <div className="h-16 md:h-20 border-b border-border dark:border-border/50 flex items-center justify-between px-4 md:px-8 bg-background/40 backdrop-blur-3xl z-10 shrink-0">
        <div className="flex items-center gap-3 md:gap-4 min-w-0">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="md:hidden h-8 w-8 text-muted-foreground dark:text-muted-foreground/50 hover:text-foreground"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="hidden md:flex h-8 w-8 text-muted-foreground dark:text-muted-foreground/50 hover:text-foreground hover:bg-brand-500/10"
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="9" x2="9" y1="3" y2="21"/></svg>
          </Button>
          <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4 w-4 md:h-5 md:w-5 text-brand-700 dark:text-brand-500" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs md:text-sm font-black uppercase italic tracking-widest truncate">{conversation.name}</span>
            <div className="flex items-center gap-1.5 md:gap-2 mt-0.5 md:mt-1">
               <div className={cn("h-1 w-1 md:h-1.5 md:w-1.5 rounded-full", isConnected ? "bg-brand-500 animate-pulse" : "bg-red-500")} />
               <span className="text-[7px] md:text-[9px] font-black tracking-[0.2em] text-muted-foreground uppercase">
                 {isConnected ? 'Stable' : 'Offline'}
               </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
           {isSearchOpen && (
             <div className="flex items-center bg-muted/50 rounded-full px-3 py-1 animate-in fade-in slide-in-from-right-5 mr-2">
               <Search className="h-4 w-4 text-muted-foreground mr-2" />
               <input
                 autoFocus
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search matrix..."
                 className="bg-transparent border-none outline-none text-xs w-[120px] md:w-[200px]"
               />
               <Button variant="ghost" size="icon" className="h-6 w-6 ml-1" onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }}>
                 <X className="h-3 w-3" />
               </Button>
             </div>
           )}

           {!isSearchOpen && (
             <Button
               variant="ghost"
               size="icon"
               onClick={() => setIsSearchOpen(true)}
               className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:text-foreground"
             >
               <Search className="h-4 w-4 md:h-5 md:w-5" />
             </Button>
           )}

           <div className="hidden xs:flex -space-x-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-6 w-6 md:h-8 md:w-8 rounded-full bg-muted/50 border-2 border-black flex items-center justify-center text-[8px] md:text-[10px] font-black">
                   {i}
                </div>
              ))}
           </div>

           <Button
             variant="ghost"
             size="icon"
             onClick={() => initiateCall('audio')}
             disabled={isCalling || isRestricted}
             className="h-8 w-8 md:h-10 md:w-10 text-brand-700 dark:text-brand-500 hover:text-brand-400 hover:bg-brand-500/10 rounded-full transition-all"
           >
             {isCalling ? <Loader2 className="h-4 w-4 md:h-5 md:w-5 animate-spin" /> : <Phone className="h-4 w-4 md:h-5 md:w-5" />}
           </Button>

           <Button
             variant="ghost"
             size="icon"
             onClick={() => initiateCall('video')}
             disabled={isCalling || isRestricted}
             className="h-8 w-8 md:h-10 md:w-10 text-brand-700 dark:text-brand-500 hover:text-brand-400 hover:bg-brand-500/10 rounded-full transition-all"
           >
             {isCalling ? <Loader2 className="h-4 w-4 md:h-5 md:w-5 animate-spin" /> : <Video className="h-4 w-4 md:h-5 md:w-5" />}
           </Button>

           <Button variant="ghost" size="icon" className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground hover:text-foreground">
              <MoreVertical className="h-4 w-4 md:h-5 md:w-5" />
           </Button>
        </div>
      </div>

      {/* Message Matrix */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 no-scrollbar z-10"
      >
        {!isSearchOpen && hasOlderMessages && (
          <div className="flex justify-center">
            <Button variant="outline" size="sm" disabled={isLoadingOlder} onClick={async () => {
              const element = scrollRef.current;
              const anchor = element ? { room: conversation.id, height: element.scrollHeight, top: element.scrollTop, oldest: messages[0]?._id } : null;
              olderScrollRef.current = anchor;
              if (!await loadOlder() && olderScrollRef.current === anchor) olderScrollRef.current = null;
            }}>
              {isLoadingOlder ? 'Loading…' : 'Load older messages'}
            </Button>
          </div>
        )}
        {((isSearchOpen && searchQuery.length >= 3) ? searchResults : messages).map((msg, index) => {
          const isMe = msg.sender?._id === user?.id;
          const senderAvatar = msg.sender.avatarUrl;

          return (
            <div
              key={msg._id || index}
              className={cn(
                "flex gap-4 animate-in fade-in duration-500 slide-in-from-bottom-2",
                isMe ? "flex-row-reverse" : "flex-row",
                searchResults.find(r => r._id === msg._id) ? "ring-2 ring-brand-500 ring-offset-4 ring-offset-background rounded-2xl" : ""
              )}
            >
              {/* Profile Avatar */}
              <div className="shrink-0 mt-0.5 md:mt-1">
                <div className={cn(
                  "h-8 w-8 md:h-10 md:w-10 rounded-xl md:rounded-2xl overflow-hidden border-2 transition-all",
                  isMe ? "border-brand-500/20 shadow-lg shadow-brand-500/5" : "border-border dark:border-border/50 bg-muted/50"
                )}>
                  {senderAvatar ? (
                    <img src={senderAvatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-foreground/10 to-transparent">
                       <span className="text-[8px] md:text-[10px] font-black uppercase text-muted-foreground dark:text-muted-foreground/50">{msg.sender?.fullName?.charAt(0)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className={cn(
                "flex flex-col max-w-[85%] md:max-w-[70%]",
                isMe ? "items-end" : "items-start"
              )}>
                <div className="flex items-center gap-2 mb-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger className={cn(
                      "text-[9px] font-black uppercase tracking-widest transition-colors outline-none",
                      isMe ? "text-brand-700 dark:text-brand-500/80" : "text-muted-foreground dark:text-muted-foreground/60",
                      (isAdminOrTeacher || (user?.role === 'student' && conversation.type === 'DIRECT')) && !isMe && "hover:text-red-500 cursor-pointer"
                    )}>
                      {msg.sender?.fullName}
                    </DropdownMenuTrigger>
                    {((isAdminOrTeacher) || (user?.role === 'student' && conversation.type === 'DIRECT') || isMe || true) && (
                      <DropdownMenuContent className="bg-background border-border rounded-2xl min-w-[150px]">
                        <DropdownMenuItem
                          onClick={() => setReplyingTo(msg)}
                          className="text-[10px] font-black uppercase tracking-widest gap-2 cursor-pointer focus:bg-brand-500/10 focus:text-brand-500"
                        >
                          <Reply className="h-3 w-3" /> Reply
                        </DropdownMenuItem>

                        {/* Security Protocol: Teachers only see modulation options for Students */}
                        {((user?.role === 'admin' || (user?.role === 'teacher' && msg.sender?.role === 'student')) && !isMe) && (
                          <DropdownMenuItem
                            onClick={() => setRestrictionTarget({ id: msg.sender!._id, name: msg.sender!.fullName })}
                            className="text-[10px] font-black uppercase tracking-widest text-orange-700 dark:text-orange-500 gap-2 cursor-pointer focus:bg-orange-500/10 focus:text-orange-500"
                          >
                            <ShieldX className="h-3 w-3" /> Restrict User (Modulation)
                          </DropdownMenuItem>
                        )}
                        {(!isAdminOrTeacher && user?.role === 'student' && conversation.type === 'DIRECT' && !isMe) && (
                          <DropdownMenuItem
                            onClick={async () => {
                              try {
                                await api.post(`/chat/talk-requests/peer-restrict/${msg.sender!._id}`);
                                toast({
                                  title: "Protocol Restricted",
                                  description: "This entity has been restricted from your matrix. Automated moderation is in effect.",
                                });
                              } catch (error: any) {
                                toast({
                                  variant: "destructive",
                                  title: "Protocol Failure",
                                  description: error.response?.data?.message || "Could not execute restriction."
                                });
                              }
                            }}
                            className="text-[10px] font-black uppercase tracking-widest text-orange-700 dark:text-orange-500 gap-2 cursor-pointer focus:bg-orange-500/10 focus:text-orange-500"
                          >
                            <ShieldX className="h-3 w-3" /> Restrict Peer
                          </DropdownMenuItem>
                        )}

                        {isMe && (
                          <DropdownMenuItem
                            onClick={() => deleteMessage(msg._id)}
                            className="text-[10px] font-black uppercase tracking-widest text-red-700 dark:text-red-500 gap-2 cursor-pointer focus:bg-red-500/10 focus:text-red-500 mt-1"
                          >
                            <X className="h-3 w-3" /> Delete Message
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    )}
                  </DropdownMenu>
                  <span className="text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/40 uppercase">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

              <div className={cn(
                "px-4 md:px-6 py-3 md:py-4 rounded-2xl md:rounded-[1.5rem] relative group",
                isMe
                  ? "bg-brand-500 text-black rounded-tr-none shadow-xl shadow-brand-500/10"
                  : "bg-muted/50 border border-border rounded-tl-none",
                msg.isDeleted ? "opacity-50 italic" : ""
              )}>
                 {msg.replyTo && (
                   <div className={cn(
                     "mb-2 p-2 rounded-lg text-xs border-l-2 opacity-80 cursor-pointer",
                     isMe ? "bg-black/10 border-black/50" : "bg-background border-brand-500"
                   )}>
                     <div className="font-black text-[9px] uppercase mb-1">{msg.replyTo.sender?.fullName}</div>
                     <div className="truncate opacity-75">{msg.replyTo.isDeleted ? "This message was deleted" : msg.replyTo.content || 'Attachment'}</div>
                   </div>
                 )}

                 {msg.isDeleted ? (
                    <p className="text-xs font-bold leading-relaxed whitespace-pre-wrap">This message was deleted</p>
                 ) : msg.type === 'text' || !msg.type ? (
                    renderMessageContent(msg.content, isMe)
                 ) : ['image', 'voice', 'file'].includes(msg.type) ? (
                    <ChatAttachment fileUrl={msg.fileUrl} type={msg.type} name={msg.content} />
                 ) : msg.type === 'call' || msg.type === 'missed_call' ? (
                    <div className="flex items-center gap-3 py-2 min-w-[200px]">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center shrink-0 border",
                        msg.type === 'missed_call'
                          ? "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-500"
                          : isMe
                            ? "bg-black/10 border-black/20 text-black"
                            : "bg-brand-500/10 border-brand-500/30 text-brand-700 dark:text-brand-500"
                      )}>
                        {msg.type === 'missed_call' ? <PhoneMissed className="h-4 w-4" /> : <PhoneCall className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <p className={cn(
                          "text-xs font-black uppercase tracking-widest",
                          msg.type === 'missed_call' && !isMe ? "text-red-700 dark:text-red-500" : ""
                        )}>
                          {msg.content}
                        </p>
                        <span className="text-[9px] font-bold opacity-60 uppercase">{msg.type === 'missed_call' ? 'Call Ended' : 'Link Established'}</span>
                      </div>
                    </div>
                 ) : (
                    <p className="text-xs">Unsupported attachment type.</p>
                 )}

                 {/* Reaction Picker Hover & Reactions List */}
                 {!msg.isDeleted && (
                   <div className={cn(
                     "absolute -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex items-center gap-1",
                     isMe ? "right-2" : "left-2"
                   )}>
                     <div className="bg-background border border-border rounded-full flex items-center shadow-lg p-0.5">
                        {commonEmojis.slice(0, 5).map(emoji => (
                           <button
                             key={emoji}
                             className="h-6 w-6 hover:scale-125 transition-transform flex items-center justify-center text-xs"
                             onClick={() => addReaction(msg._id, emoji)}
                           >
                             {emoji}
                           </button>
                        ))}
                     </div>
                   </div>
                 )}

                 {/* Display Reactions */}
                 {msg.reactions && msg.reactions.length > 0 && (
                   <div className={cn(
                     "absolute -bottom-3 flex gap-1 z-10",
                     isMe ? "left-4 flex-row-reverse" : "right-4 flex-row"
                   )}>
                     {msg.reactions.map((r, i) => (
                       <div
                         key={i}
                         onClick={() => addReaction(msg._id, r.emoji)}
                         className={cn(
                           "bg-background border border-border rounded-full px-1.5 py-0.5 text-[10px] flex items-center gap-1 shadow-sm cursor-pointer hover:bg-muted",
                           r.users.includes(user?.id || '') ? "border-brand-500 bg-brand-500/10" : ""
                         )}
                       >
                         <span>{r.emoji}</span>
                         <span className="font-bold opacity-70">{r.users.length}</span>
                       </div>
                     ))}
                   </div>
                 )}
              </div>
            </div>
          </div>
        );
      })}

        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
             <div className="flex gap-1 h-4 items-center">
                <span className="h-1 w-1 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-1 w-1 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                <span className="h-1 w-1 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }} />
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500/60 lowercase italic">
               {typingUsers.join(', ')} typing...
             </span>
          </div>
        )}
      </div>

      {/* Input Terminal */}
      <div className="p-8 pt-4 z-10 relative">
        {/* Mention Dropdown */}
        {mentionSearch !== null && filteredParticipants.length > 0 && (
          <div
            ref={mentionDropdownRef}
            className="absolute bottom-full left-8 mb-4 w-64 bg-background border border-border backdrop-blur-3xl rounded-[1.5rem] shadow-2xl animate-in slide-in-from-bottom-4 duration-300 z-50 overflow-hidden"
          >
             <div className="p-3 border-b border-border dark:border-border/50 bg-muted/50">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Mention STUDENT</span>
             </div>
             <ScrollArea className="max-h-60">
                {filteredParticipants.map((p: any, i: number) => (
                   <button
                     key={p._id}
                     onClick={() => selectMention(p)}
                     onMouseEnter={() => setSelectedMentionIndex(i)}
                     className={cn(
                       "w-full flex items-center gap-3 px-4 py-3 transition-all text-left",
                       selectedMentionIndex === i ? "bg-brand-500 text-black" : "hover:bg-muted/50"
                     )}
                   >
                      <div className={cn(
                        "h-8 w-8 rounded-xl overflow-hidden border",
                        selectedMentionIndex === i ? "border-black/20" : "border-border"
                      )}>
                         {p.avatarUrl ? (
                            <img src={p.avatarUrl} alt="" className="h-full w-full object-cover" />
                         ) : (
                            <div className="h-full w-full flex items-center justify-center bg-muted">
                               <span className="text-[10px] font-black uppercase">{p.fullName.charAt(0)}</span>
                            </div>
                         )}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                         <span className="text-xs font-bold truncate leading-none mb-1">{p.fullName}</span>
                         <span className={cn(
                           "text-[8px] font-black uppercase tracking-widest opacity-60",
                           selectedMentionIndex === i ? "text-black" : "text-muted-foreground"
                         )}>{p.role}</span>
                      </div>
                   </button>
                ))}
             </ScrollArea>
          </div>
        )}

        {showEmojis && (
          <div className="absolute bottom-full left-8 mb-4 p-4 bg-background border border-border backdrop-blur-3xl rounded-[2rem] shadow-2xl animate-in slide-in-from-bottom-4 duration-300 z-50">
             <div className="flex justify-between items-center mb-3 px-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60">Select Reaction</span>
                <button
                  onClick={() => setShowEmojis(false)}
                  className="h-5 w-5 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
                >
                   <ShieldX className="h-3 w-3 text-red-700 dark:text-red-500/60" />
                </button>
             </div>
             <div className="grid grid-cols-6 gap-2">
             {commonEmojis.map(emoji => (
               <button
                key={emoji}
                onClick={() => addEmoji(emoji)}
                className="h-10 w-10 flex items-center justify-center text-xl hover:bg-muted/50 rounded-xl transition-all"
               >
                 {emoji}
               </button>
             ))}
           </div>
        </div>
        )}

        {replyingTo && (
           <div className="flex items-center justify-between p-3 bg-muted/30 border border-border dark:border-border/50 rounded-t-2xl mb-1 ml-4 mr-4 animate-in fade-in slide-in-from-bottom-2">
             <div className="flex flex-col overflow-hidden text-left border-l-2 border-brand-500 pl-2">
                <span className="text-[10px] font-black uppercase text-brand-700 dark:text-brand-500">Replying to {replyingTo.sender?.fullName}</span>
                <span className="text-xs truncate opacity-70">{replyingTo.content || 'Attachment'}</span>
             </div>
             <button onClick={() => setReplyingTo(null)} className="h-6 w-6 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground transition-colors">
               <X className="h-3 w-3" />
             </button>
           </div>
        )}

        <div className={cn(
          "p-2 rounded-[2rem] bg-muted/50 border backdrop-blur-xl flex items-center gap-2 shadow-2xl transition-all",
          replyingTo ? "rounded-tl-none rounded-tr-none" : "",
          isRestricted ? "border-red-500/20 bg-red-500/5 grayscale" : "border-border dark:border-border/50 focus-within:border-brand-500/50 focus-within:shadow-brand-500/5",
          isRecording && "border-brand-500/50 bg-brand-500/5"
        )}>
          <input type="file" hidden ref={fileInputRef} onChange={handleFileUpload} accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,audio/webm,audio/ogg,audio/wav,audio/mpeg,audio/mp4" />

          {!isRecording ? (
            <>
              <div className="flex items-center gap-1 md:gap-2">
                 <Button
                   variant="ghost"
                   size="icon"
                   disabled={isUploading || isRestricted}
                   className="h-10 w-10 md:h-12 md:w-12 rounded-full text-muted-foreground hover:bg-muted/50"
                   onClick={() => fileInputRef.current?.click()}
                 >
                   {isUploading ? <Loader2 className="h-4 w-4 md:h-5 md:w-5 animate-spin text-brand-700 dark:text-brand-500" /> : <Paperclip className="h-4 w-4 md:h-5 md:w-5" />}
                 </Button>

                 <Button
                   variant="ghost"
                   size="icon"
                   disabled={isRestricted}
                   onClick={() => setShowEmojis(!showEmojis)}
                   className={cn("hidden xs:flex h-10 w-10 md:h-12 md:w-12 rounded-full transition-all", showEmojis ? "bg-brand-500/10 text-brand-700 dark:text-brand-500" : "text-muted-foreground hover:bg-muted/50")}
                 >
                   <Smile className="h-4 w-4 md:h-5 md:w-5" />
                 </Button>
              </div>

              <textarea
                rows={1}
                readOnly={isRestricted}
                placeholder={isRestricted ? "SUSPENDED" : "Type message..."}
                className="flex-1 bg-transparent border-none outline-none resize-none py-2 md:py-3 px-2 md:px-4 text-[13px] md:text-sm font-bold placeholder:text-muted-foreground/30 no-scrollbar max-h-32 min-w-0"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
              />

              <div className="flex items-center gap-1 md:gap-2">
                 {!inputText.trim() && (
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={isRestricted}
                      onClick={startRecording}
                      className="h-10 w-10 md:h-12 md:w-12 rounded-full text-muted-foreground hover:bg-muted/50 disabled:opacity-30"
                    >
                      <Mic className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                 )}

                 <Button
                   onClick={handleSend}
                   disabled={!inputText.trim() || isRestricted || isSending || !isConnected}
                   className="h-10 w-10 md:h-14 md:w-14 rounded-full bg-brand-500 hover:bg-brand-600 text-black shadow-xl shadow-brand-500/20 shrink-0"
                 >
                   <Send className="h-4 w-4 md:h-5 md:w-5" />
                 </Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-between px-4 py-2">
               <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500">Recording Voice Protocol...</span>
               </div>
               <div className="flex items-center gap-4">
                  <span className="text-sm font-mono font-bold text-foreground">{formatDuration(recordingDuration)}</span>
                  <Button
                    onClick={stopRecording}
                    className="h-10 w-10 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </Button>
               </div>
            </div>
          )}
        </div>

          {isRestricted && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md rounded-[2rem] flex flex-col items-center justify-center p-6 text-center z-30 animate-in fade-in duration-500">
               <div className="relative mb-6">
                 <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20 animate-pulse" />
                 <div className="relative h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                    <ShieldX className="h-8 w-8 text-red-700 dark:text-red-500" />
                 </div>
               </div>
               <div className="space-y-2">
                 <h3 className="text-xl font-black uppercase italic tracking-tighter text-red-700 dark:text-red-500">
                   {isPeerRestricted ? 'Protocol Restricted' : 'Global Lockdown'}
                 </h3>
                 <p className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em] opacity-80">
                   {isPeerRestricted
                     ? 'This entity has been restricted from your matrix.'
                     : 'Communication link suspended by administration'}
                 </p>
               </div>

               {!isPeerRestricted && (
                 <div className="mt-8 grid grid-cols-2 gap-4 w-full max-w-xs">
                    <div className="p-3 rounded-xl bg-muted/50 border border-border dark:border-border/50">
                       <span className="block text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60 mb-1">Time Remaining</span>
                       <span className="text-xs font-black text-foreground uppercase">{restrictionInfo?.until === 'Permanent' ? 'PERMANENT' : restrictionInfo?.remaining || 'SYNCING...'}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-muted/50 border border-border dark:border-border/50">
                       <span className="block text-[8px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60 mb-1">Authorization</span>
                       <span className="text-xs font-black text-foreground uppercase">BATCH 7</span>
                    </div>
                 </div>
               )}

               <p className="mt-6 text-[9px] font-bold text-muted-foreground dark:text-muted-foreground/50 uppercase tracking-widest max-w-xs italic leading-relaxed">
                 {isPeerRestricted
                   ? 'Automated moderation is in effect for this link.'
                   : <>Rationale: <span className="text-foreground/80">{restrictionInfo?.reason}</span></>}
               </p>
            </div>
          )}
        </div>
      {/* Administrative Modulation Matrix */}
      {restrictionTarget && (
        <ChatRestrictionModal
          isOpen={!!restrictionTarget}
          onClose={() => setRestrictionTarget(null)}
          userId={restrictionTarget.id}
          userName={restrictionTarget.name}
        />
      )}

      {/* Active Call Widget */}
      {callData && (
        <AudioCallWidget
          token={callData.token}
          wsUrl={callData.url}
          roomName={conversation.name}
          callType={callData.callType}
          onDisconnect={(wasAnswered) => {
            sessionStorage.removeItem('active_call_room');
            setCallData(null);
            socket?.emit('call-ended', { roomId: conversation.id });
            if (!wasAnswered && socket) {
              socket.emit('call-cancel', { roomId: conversation.id });
            }
          }}
        />
      )}
    </div>
  );
};
