'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { IncomingCallModal } from '@/modules/chat/components/incoming-call-modal';
import { AudioCallWidget } from '@/modules/chat/components/audio-call-widget';
import api from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { playNotificationSound } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/use-auth-store';
import { readJwtSid } from '@/lib/jwt-sid';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: Set<string>;
  isUserOnline: (userId: string) => boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: new Set(),
  isUserOnline: () => false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const authToken = useAuthStore((state) => state.token);
  const authUserId = useAuthStore((state) => state.user?.id);

  useEffect(() => {
    const token =
      authToken ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('auth_token')
        : null);

    if (!token || !authUserId) return;

    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token,
      },
      // The backend uses this room to target FORCE_LOGOUT events to this user.
      query: {
        userId: authUserId,
      },
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
     
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      
      setIsConnected(false);
    });

    // --- Presence Listeners ---
    socketInstance.on('online-users', (userIds: string[]) => {
      setOnlineUsers(new Set(userIds));
    });

    socketInstance.on('user-online', ({ userId }: { userId: string }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        next.add(userId);
        return next;
      });
    });

    socketInstance.on('user-offline', ({ userId }: { userId: string }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [authToken, authUserId]);

  const isUserOnline = useCallback((userId: string) => {
    return onlineUsers.has(userId);
  }, [onlineUsers]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, onlineUsers, isUserOnline }}>
      {children}
      <GlobalCallListener />
    </SocketContext.Provider>
  );
};

function GlobalCallListener() {
  const { socket } = useSocket();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [incomingCall, setIncomingCall] = useState<{ roomId: string; caller: any; callType?: 'audio' | 'video' } | null>(null);
  const [activeCallData, setActiveCallData] = useState<{ token: string, url: string, roomId: string, roomName: string, callType: 'audio' | 'video' } | null>(null);
  
  // --- Call Ringing Timeout (30 seconds) ---
  const [callTimeoutId, setCallTimeoutId] = useState<NodeJS.Timeout | null>(null);

  // Auto-reject incoming call after 30 seconds
  useEffect(() => {
    if (incomingCall) {
      const timeout = setTimeout(() => {
        // Auto-reject if not answered within 30 seconds
        if (socket) {
          socket.emit('call-respond', { 
            callerId: incomingCall.caller._id, 
            accepted: false,
            roomId: incomingCall.roomId
          });
        }
        setIncomingCall(null);
      }, 30000);
      setCallTimeoutId(timeout);
      return () => clearTimeout(timeout);
    } else {
      if (callTimeoutId) {
        clearTimeout(callTimeoutId);
        setCallTimeoutId(null);
      }
    }
  }, [incomingCall]);

  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data: { roomId: string, caller: any, callType?: 'audio' | 'video' }) => {
      // Prevent race conditions where User A and User B call each other at the exact same time
      const currentActiveRoom = sessionStorage.getItem('active_call_room');
      if (currentActiveRoom === data.roomId) {
        return; // Already initiating a call to this room, ignore the incoming ring to avoid dual modals
      }
      if (currentActiveRoom || activeCallData) {
        socket.emit('call-respond', { callerId: data.caller._id, accepted: false, roomId: data.roomId });
        return;
      }
      // Browser notifications keep an incoming call visible when this portal
      // tab is in the background. Permission is deliberately user-controlled.
      if (document.visibilityState !== 'visible' && 'Notification' in window && Notification.permission === 'granted') {
        const notification = new Notification(`Incoming ${data.callType === 'video' ? 'video' : 'audio'} call`, {
          body: `${data.caller.fullName} is calling you.`,
          icon: data.caller.avatarUrl || '/logo.png',
          tag: `call-${data.roomId}`,
        });
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      }
      setIncomingCall(data);
    };

    const handleCallResponse = async (data: { responderId: string, accepted: boolean }) => {
      // This is mostly for the caller to know if the receiver rejected, but LiveKit handles the actual connection.
      if (!data.accepted) {
        // Maybe show a toast
        
      }
    };

    const handleDirectMessage = () => {
      // Refresh the conversations list so the new direct chat appears in the sidebar!
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['unread-counts'] });
      // playNotificationSound(); // Disabled per user request
    };

    const handleCallCancelled = (data: { roomId: string }) => {
      setIncomingCall((prev) => {
        if (prev?.roomId === data.roomId) return null;
        return prev;
      });
    };

    const handleCallBusy = (data: { message?: string }) => {
      toast({ title: 'Call unavailable', description: data.message || 'This person is already in another call.', variant: 'destructive' });
    };

    const handleCallEnded = (data: { roomId: string }) => {
      // The other participant ended the call — close our call widget
      setActiveCallData((prev) => {
        if (prev?.roomId === data.roomId) {
          sessionStorage.removeItem('active_call_room');
          return null;
        }
        return prev;
      });
    };

    const handleForceLogout = (data: { sid?: string; reason?: string }) => {
      const currentToken = useAuthStore.getState().token;
      const currentSid = readJwtSid(currentToken);

      // A normal device replacement sends the kicked session id. Only that
      // browser should be logged out. An event without sid means invalidate all.
      if (data.sid && data.sid !== currentSid) return;

      useAuthStore.getState().logout();
      queryClient.clear();

      toast({
        title: 'Signed out',
        description:
          data.reason ||
          'This device is no longer authorized for this account.',
        variant: 'destructive',
      });

      window.location.replace('/login?error=security_breach');
    };

    socket.on('incoming-call', handleIncomingCall);
    socket.on('call-response', handleCallResponse);
    socket.on('directMessage', handleDirectMessage);
    socket.on('call-cancelled', handleCallCancelled);
    socket.on('call-busy', handleCallBusy);
    socket.on('call-ended', handleCallEnded);
    socket.on('FORCE_LOGOUT', handleForceLogout);

    return () => {
      socket.off('incoming-call', handleIncomingCall);
      socket.off('call-response', handleCallResponse);
      socket.off('directMessage', handleDirectMessage);
      socket.off('call-cancelled', handleCallCancelled);
      socket.off('call-busy', handleCallBusy);
      socket.off('call-ended', handleCallEnded);
      socket.off('FORCE_LOGOUT', handleForceLogout);
    };
  }, [socket, queryClient, toast, activeCallData]);

  const acceptCall = async () => {
    if (!incomingCall) return;
    try {
      const { data } = await api.get(`/chat/call/token?room=${incomingCall.roomId}`);
      setActiveCallData({ 
        token: data.token, 
        url: data.url, 
        roomId: incomingCall.roomId,
        roomName: incomingCall.caller.fullName,
        callType: incomingCall.callType || 'audio',
      });
      socket?.emit('call-respond', { callerId: incomingCall.caller._id, accepted: true, roomId: incomingCall.roomId });
    } catch (e) {
      console.error('Failed to join call');
    } finally {
      setIncomingCall(null);
    }
  };

  const rejectCall = () => {
    if (!incomingCall) return;
    socket?.emit('call-respond', { callerId: incomingCall.caller._id, accepted: false, roomId: incomingCall.roomId });
    setIncomingCall(null);
  };

  return (
    <>
      <IncomingCallModal 
        caller={incomingCall?.caller || null} 
        callType={incomingCall?.callType || 'audio'}
        onAccept={acceptCall} 
        onReject={rejectCall} 
      />
      {activeCallData && (
        <AudioCallWidget 
          token={activeCallData.token} 
          wsUrl={activeCallData.url} 
          roomName={activeCallData.roomName}
          callType={activeCallData.callType}
          onDisconnect={(wasAnswered) => {
            setActiveCallData(null);
            socket?.emit('call-ended', { roomId: activeCallData.roomId });
            sessionStorage.removeItem('active_call_room');
            // Receiver disconnecting. We don't need to send call-cancel since the caller handles it if missed, 
            // and if answered, we're just leaving the room.
          }} 
        />
      )}
    </>
  );
}
