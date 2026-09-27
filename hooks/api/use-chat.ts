import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatService } from '@/services/chat-service';
import { useSocket } from '@/providers/socket-provider';
import { ChatMessage } from '@/types/chat';
import { useToast } from '@/hooks/use-toast';
import { playNotificationSound } from '@/lib/utils';

export const useChat = (roomId?: string, surveillanceTargetId?: string) => {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const typingUsersRef = useRef(new Map<string, string>());
  const typingTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const publishTypingUsers = useCallback(() => {
    setTypingUsers([...new Set(typingUsersRef.current.values())]);
  }, []);

  useEffect(() => {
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
    queryFn: () => roomId ? ChatService.getMessageHistory(roomId) : Promise.resolve([]),
    enabled: !!roomId && isConnected,
    refetchOnMount: 'always',
  });

  const participantsQuery = useQuery({
    queryKey: ['chat-participants', roomId],
    queryFn: () => roomId ? ChatService.getParticipants(roomId) : Promise.resolve([]),
    enabled: !!roomId && isConnected,
  });

  // Sync messages state with history query
  useEffect(() => {
    if (historyQuery.data) {
      setMessages(historyQuery.data);
    }
  }, [historyQuery.data]);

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
    if (!socket || !roomId) return;
    socket.emit('mark-read', { roomId });
    // Optimistically clear the unread count for this room
    queryClient.setQueryData(['unread-counts'], (old: Record<string, number> | undefined) => {
      if (!old) return old;
      return { ...old, [roomId]: 0 };
    });
  }, [socket, roomId]);

  // 3. WebSocket Listeners
  useEffect(() => {
    if (!socket || !roomId) return;

    // Join the specific room
    socket.emit('joinRoom', roomId);

    // Listen for new messages
    const handleNewMessage = (message: ChatMessage) => {
      if (message.roomId === roomId) {
        // Direct messages arrive on both the conversation room and the
        // recipient's personal socket room. Keep one copy by message ID.
        let wasAdded = false;
        setMessages((prev) => {
          if (prev.some((item) => item._id === message._id)) return prev;
          wasAdded = true;
          return [...prev, message];
        });
        if (wasAdded) playNotificationSound();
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

    const handleTyping = ({ userId, fullName, isTyping }: any) => {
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
      queryClient.setQueryData(['chat-history', roomId], (old: ChatMessage[] | undefined) => {
        if (!old) return old;
        return old.map(msg => msg._id === updatedMessage._id ? updatedMessage : msg);
      });
    };

    const handleMessageDeleted = (deletedMessage: ChatMessage) => {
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
      socket.off('newMessage');
      socket.off('directMessage');
      socket.off('userTyping');
      socket.off('error');
      socket.off('message-reaction-updated');
      socket.off('message-deleted');
    };
  }, [socket, roomId, queryClient, publishTypingUsers]);

  // 4. Actions
  const sendMessage = useCallback((content: string, type: string = 'TEXT', fileUrl?: string, mentionIds?: string[], replyTo?: string) => {
    if (!socket || !roomId) return;
    socket.emit('sendMessage', { roomId, content, type, fileUrl, mentionIds, replyTo });
  }, [socket, roomId]);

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
    messages,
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
