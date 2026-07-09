export interface ChatMessage {
  _id: string;
  roomId: string; // Batch ID or Course ID
  sender: {
    _id: string;
    fullName: string;
    role: string;
    avatarUrl?: string;
  };
  content: string;
  type: 'text' | 'image' | 'file' | 'voice' | 'call' | 'missed_call';
  fileUrl?: string;
  metadata?: any;
  createdAt: string;
}

export interface Conversation {
  id: string;
  name: string;
  type: 'BATCH' | 'COURSE' | 'PRIVATE' | 'DIRECT';
  lastMessage?: ChatMessage;
  unreadCount?: number;
  courseName?: string;
}
