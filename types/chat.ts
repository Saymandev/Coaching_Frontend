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
  isDeleted?: boolean;
  replyTo?: {
    _id: string;
    content: string;
    type: string;
    isDeleted: boolean;
    sender: {
      fullName: string;
    }
  };
  reactions?: {
    emoji: string;
    users: string[];
  }[];
}

export interface Conversation {
  id: string;
  name: string;
  type: 'BATCH' | 'COURSE' | 'PRIVATE' | 'DIRECT';
  lastMessage?: ChatMessage;
  unreadCount?: number;
  courseName?: string;
}
