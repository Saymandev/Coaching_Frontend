import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatService } from '@/services/chat-service';
import { useSocket } from '@/providers/socket-provider';
import { ChatMessage } from '@/types/chat';
import { useToast } from '@/hooks/use-toast';
import { playNotificationSound } from '@/lib/utils';
import { confirmChatSend, mergeChatHistory } from '@/lib/chat-delivery';

export const useChat = (roomId?: string, surveillanceTargetId?: string) => {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const liveMessagesRef = useRef(new Map<string, Map<string, ChatMessage>>());
  type PageState = { cursor?: string; hasMore: boolean; loading: boolean; loadedOlder: boolean };
  const olderRequests = useRef(new Set<string>());
  const pageQuery = useQuery<PageState>({
    queryKey: ['chat-pagination', roomId], enabled: false,
    initialData: { hasMore: false, loading: false, loadedOlder: false },
  });
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const typingUsersRef = useRef(new Map<string, string>());
  const typingTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const publishTypingUsers = useCallback(() => {
    setTypingUsers([...new Set(typingUsersRef.current.values())]);
  }, []);

  useEffect(() => {
    setTypingUsers([]);
    // Typing is deliberately ephemeral. A browser can close or change rooms
    // without sending the final "false" event, so never keep stale presence.
    return () => {
      typingTimersRef.current.forEach((timer) => clearTimeout(timer));
      typingTimersRef.current.clear();
      typingUsersRef.current.clear();
    };
  }, [roomId]);

  // 1. Fetch Conversations
  const conversationsQuery = useQuery({
    queryKey: ['conversations', surveillanceTargetId],
    queryFn: () => surveillanceTargetId 
      ? ChatService.getAdminSurveillanceConversations(surveillanceTargetId)
      : ChatService.getConversations(),
  });

  // 1b. Fetch Unread Counts
  const unreadCountsQuery = useQuery({
    queryKey: ['unread-counts'],
    queryFn: () => ChatService.getUnreadCounts(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // 2. Fetch History via REST
  const historyQuery = useQuery({
    queryKey: ['chat-history', roomId],
    queryFn: async () => {
      if (!roomId) return [];
      const live = new Map<string, ChatMessage>();
      liveMessagesRef.current.set(roomId, live);
      const history = await ChatService.getMessageHistory(roomId);
      const page = queryClient.getQueryData<PageState>(['chat-pagination', roomId]);
      queryClient.setQueryData<PageState>(['chat-pagination', roomId], old => old?.loadedOlder ? old : {
        cursor: history[0]?._id, hasMore: history.length === 50, loading: false, loadedOlder: false,
      });
      const cached = page?.loadedOlder ? queryClient.getQueryData<ChatMessage[]>(['chat-history', roomId]) || [] : [];
      return mergeChatHistory(mergeChatHistory(cached, history), live.values());
    },
    enabled: !!roomId,
    refetchOnMount: 'always',
  });

  const loadOlder = useCallback(async () => {
    if (!roomId || olderRequests.current.has(roomId)) return false;
    const key = ['chat-pagination', roomId];
    const page = queryClient.getQueryData<PageState>(key);
    if (!page?.hasMore || !page.cursor) return false;
    olderRequests.current.add(roomId);
    queryClient.setQueryData<PageState>(key, { ...page, loading: true });
    try {
      const older = await ChatService.getMessageHistory(roomId, page.cursor);
      queryClient.setQueryData<ChatMessage[]>(['chat-history', roomId], current => mergeChatHistory(older, current || []));
      queryClient.setQueryData<PageState>(key, {
        cursor: older[0]?._id || page.cursor, hasMore: older.length === 50,
        loading: false, loadedOlder: true,
      });
      return older.length > 0;
    } catch {
      queryClient.setQueryData<PageState>(key, { ...page, loading: false });
      toast({ variant: 'destructive', title: 'Could not load older messages', description: 'Your current messages are unchanged. Please try again.' });
      return false;
    } finally { olderRequests.current.delete(roomId); }
  }, [roomId, queryClient, toast]);

  const participantsQuery = useQuery({
    queryKey: ['chat-participants', roomId],
    queryFn: () => roomId ? ChatService.getParticipants(roomId) : Promise.resolve([]),
    enabled: !!roomId,
  });

  useEffect(() => {
    if (!historyQuery.isError) return;
    console.error('[Chat] History request failed:', historyQuery.error);
    toast({
      variant: 'destructive',
      title: 'Conversation history unavailable',
      description: 'Please refresh once. If it continues, the server history request needs attention.',
    });
  }, [historyQuery.isError, historyQuery.error, toast]);

  // Mark conversation as read when opened
  useEffect(() => {
    if (!socket || !roomId || !isConnected) return;
    socket.emit('mark-read', { roomId });
    // Optimistically clear the unread count for this room
    queryClient.setQueryData(['unread-counts'], (old: Record<string, number> | undefined) => {
      if (!old) return old;
      return { ...old, [roomId]: 0 };
    });
  }, [socket, roomId, isConnected, queryClient]);

  // 3. WebSocket Listeners
  useEffect(() => {
    if (!socket || !roomId || !isConnected) return;

    // Join the specific room
    socket.emit('joinRoom', roomId);
    // A reconnected socket has lost its server-side room memberships.
    void queryClient.invalidateQueries({ queryKey: ['chat-history', roomId] });
    void queryClient.invalidateQueries({ queryKey: ['conversations'] });

    // Listen for new messages
    const handleNewMessage = (message: ChatMessage) => {
      if (message.roomId === roomId) {
        // Direct messages arrive on both the conversation room and the
        // recipient's personal socket room. Keep one copy by message ID.
        liveMessagesRef.current.get(roomId)?.set(message._id, message);
        const previous = queryClient.getQueryData<ChatMessage[]>(['chat-history', roomId]);
        if (!previous?.some(item => item._id === message._id)) playNotificationSound();
        queryClient.setQueryData(['chat-history', roomId], (prev: ChatMessage[] = []) => {
          if (prev.some((item) => item._id === message._id)) return prev;
          return [...prev, message];
        });
        // Mark as read since user is viewing this room
        socket.emit('mark-read', { roomId });
      }
      
      // Update conversations to reflect last message
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['unread-counts'] });

      if (message.roomId !== roomId) {
        toast({
          title: `New Signal: ${message.sender?.fullName}`,
          description: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
          variant: "default",
        });
      }
    };

    const handleTyping = ({ userId, fullName, isTyping, roomId: typingRoomId }: any) => {
      if (typingRoomId && typingRoomId !== roomId) return;
      const existingTimer = typingTimersRef.current.get(userId);
      if (existingTimer) clearTimeout(existingTimer);

      if (!isTyping) {
        typingTimersRef.current.delete(userId);
        typingUsersRef.current.delete(userId);
        publishTypingUsers();
        return;
      }

      typingUsersRef.current.set(userId, fullName);
      publishTypingUsers();
      // If the sender disappears, their indicator vanishes in five seconds.
      const timer = setTimeout(() => {
        typingTimersRef.current.delete(userId);
        typingUsersRef.current.delete(userId);
        publishTypingUsers();
      }, 5000);
      typingTimersRef.current.set(userId, timer);
    };

    const handleError = (error: any) => {
      toast({
        variant: "destructive",
        title: "Protocol Lockdown",
        description: error.message || "Communication link suspended.",
      });
    };

    const handleReactionUpdated = (updatedMessage: ChatMessage) => {
      if (updatedMessage.roomId !== roomId) return;
      liveMessagesRef.current.get(roomId)?.set(updatedMessage._id, updatedMessage);
      queryClient.setQueryData(['chat-history', roomId], (old: ChatMessage[] | undefined) => {
        if (!old) return old;
        return old.map(msg => msg._id === updatedMessage._id ? updatedMessage : msg);
      });
    };

    const handleMessageDeleted = (deletedMessage: ChatMessage) => {
      if (deletedMessage.roomId !== roomId) return;
      liveMessagesRef.current.get(roomId)?.set(deletedMessage._id, deletedMessage);
      queryClient.setQueryData(['chat-history', roomId], (old: ChatMessage[] | undefined) => {
        if (!old) return old;
        return old.map(msg => msg._id === deletedMessage._id ? deletedMessage : msg);
      });
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('directMessage', handleNewMessage);
    socket.on('userTyping', handleTyping);
    socket.on('error', handleError);
    socket.on('message-reaction-updated', handleReactionUpdated);
    socket.on('message-deleted', handleMessageDeleted);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('directMessage', handleNewMessage);
      socket.off('userTyping', handleTyping);
      socket.off('error', handleError);
      socket.off('message-reaction-updated', handleReactionUpdated);
      socket.off('message-deleted', handleMessageDeleted);
      socket.emit('leaveRoom', roomId);
      liveMessagesRef.current.delete(roomId);
    };
  }, [socket, roomId, isConnected, queryClient, publishTypingUsers, toast]);

  // 4. Actions
  const sendMessage = useCallback(async (content: string, type: string = 'text', fileUrl?: string, mentionIds?: string[], replyTo?: string): Promise<boolean> => {
    if (!socket?.connected || !roomId) {
      toast({ variant: 'destructive', title: 'Not connected', description: 'Your message was not sent. Please wait for reconnection.' });
      return false;
    }
    try {
      const message = await confirmChatSend<ChatMessage>(socket, { roomId, content, type, fileUrl, mentionIds, replyTo });
      liveMessagesRef.current.get(roomId)?.set(message._id, message);
      queryClient.setQueryData(['chat-history', roomId], (old: ChatMessage[] = []) =>
        old.some(item => item._id === message._id) ? old : [...old, message]);
      return true;
    } catch (error) {
      toast({ variant: 'destructive', title: 'Message not confirmed', description: error instanceof Error ? `${error.message} Check the conversation before sending again.` : 'Check the conversation before sending again.' });
      void queryClient.invalidateQueries({ queryKey: ['chat-history', roomId] });
      return false;
    }
  }, [socket, roomId, queryClient, toast]);

  const sendTyping = useCallback((isTyping: boolean) => {
    if (!socket || !roomId) return;
    socket.emit('typing', { roomId, isTyping });
  }, [socket, roomId]);

  const addReaction = useCallback((messageId: string, emoji: string) => {
    if (!socket || !roomId) return;
    socket.emit('add-reaction', { roomId, messageId, emoji });
  }, [socket, roomId]);

  const deleteMessage = useCallback((messageId: string) => {
    if (!socket || !roomId) return;
    socket.emit('delete-message', { roomId, messageId });
  }, [socket, roomId]);

  return {
    conversations: conversationsQuery.data || [],
    messages: historyQuery.data || [],
    loadOlder,
    hasOlderMessages: pageQuery.data.hasMore,
    isLoadingOlder: pageQuery.data.loading,
    participants: participantsQuery.data || [],
    typingUsers,
    unreadCounts: unreadCountsQuery.data || {},
    isLoading: conversationsQuery.isLoading || (!!roomId && (historyQuery.isLoading || participantsQuery.isLoading)),
    sendMessage,
    sendTyping,
    addReaction,
    deleteMessage,
    isConnected,
    refetchParticipants: participantsQuery.refetch,
  };
};
