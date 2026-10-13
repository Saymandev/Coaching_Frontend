import api from '@/lib/api-client';
import { ChatMessage, Conversation } from '@/types/chat';

export const ChatService = {
  getConversations: async () => {
    // Note: This endpoint should return BATCHES and COURSES the user is part of
    const { data } = await api.get<Conversation[]>('/chat/conversations');
    return data;
  },

  getMessageHistory: async (roomId: string, beforeId?: string) => {
    const { data } = await api.get<ChatMessage[]>(`/chat/history/${encodeURIComponent(roomId)}`, {
      params: { limit: 50, ...(beforeId ? { beforeId } : {}) },
    });
    return data;
  },

  getAdminSurveillanceConversations: async (targetUserId: string) => {
    const { data } = await api.get<Conversation[]>(`/chat/admin/surveillance/${targetUserId}`);
    return data;
  },

  sendMessage: async (roomId: string, content: string, type: string = 'TEXT') => {
    const { data } = await api.post<ChatMessage>('/chat', {
      roomId,
      content,
      type
    });
    return data;
  },

  restrictUser: async (userId: string, durationMinutes: number, reason: string) => {
    const { data } = await api.patch(`/chat/restrict/${userId}`, {
      durationMinutes,
      reason
    });
    return data;
  },
  
  getParticipants: async (roomId: string) => {
    const { data } = await api.get<any[]>(`/chat/participants/${roomId}`);
    return data;
  },

  getUnreadCounts: async (): Promise<Record<string, number>> => {
    const { data } = await api.get<Record<string, number>>('/chat/unread-counts');
    return data;
  }
};
