import { useState, useEffect, useCallback } from 'react';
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

  // 1. Fetch Conversations
  const conversationsQuery = useQuery({
    queryKey: ['conversations', surveillanceTargetId],
    queryFn: () => surveillanceTargetId 
      ? ChatService.getAdminSurveillanceConversations(surveillanceTargetId)
      : ChatService.getConversations(),
  });

  // 2. Fetch History via REST
  const historyQuery = useQuery({
    queryKey: ['chat-history', roomId],
    queryFn: () => roomId ? ChatService.getMessageHistory(roomId) : Promise.resolve([]),
    enabled: !!roomId && isConnected,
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

  // 3. WebSocket Listeners
  useEffect(() => {
    if (!socket || !roomId) return;

    // Join the specific room
    socket.emit('joinRoom', roomId);

    // Listen for new messages
    const handleNewMessage = (message: ChatMessage) => {
      if (message.roomId === roomId) {
        setMessages((prev) => [...prev, message]);
        playNotificationSound();
      }
      
      // Update conversations to reflect last message
      queryClient.invalidateQueries({ queryKey: ['conversations'] });

      toast({
        title: `New Signal: ${message.sender?.fullName}`,
        description: message.content.substring(0, 50) + (message.content.length > 50 ? '...' : ''),
        variant: "default",
      });
    };

    const handleTyping = ({ userId, fullName, isTyping }: any) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          return prev.includes(fullName) ? prev : [...prev, fullName];
        } else {
          return prev.filter(u => u !== fullName);
        }
      });
    };

    const handleError = (error: any) => {
      toast({
        variant: "destructive",
        title: "Protocol Lockdown",
        description: error.message || "Communication link suspended.",
      });
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('directMessage', handleNewMessage);
    socket.on('userTyping', handleTyping);
    socket.on('error', handleError);

    return () => {
      socket.off('newMessage');
      socket.off('directMessage');
      socket.off('userTyping');
      socket.off('error');
    };
  }, [socket, roomId, queryClient]);

  // 4. Actions
  const sendMessage = useCallback((content: string, type: string = 'TEXT', fileUrl?: string, mentionIds?: string[]) => {
    if (!socket || !roomId) return;
    socket.emit('sendMessage', { roomId, content, type, fileUrl, mentionIds });
  }, [socket, roomId]);

  const sendTyping = useCallback((isTyping: boolean) => {
    if (!socket || !roomId) return;
    socket.emit('typing', { roomId, isTyping });
  }, [socket, roomId]);

  return {
    conversations: conversationsQuery.data || [],
    messages,
    participants: participantsQuery.data || [],
    typingUsers,
    isLoading: conversationsQuery.isLoading || (!!roomId && (historyQuery.isLoading || participantsQuery.isLoading)),
    sendMessage,
    sendTyping,
    isConnected,
    refetchParticipants: participantsQuery.refetch,
  };
};
