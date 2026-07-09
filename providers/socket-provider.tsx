'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { IncomingCallModal } from '@/modules/chat/components/incoming-call-modal';
import { AudioCallWidget } from '@/modules/chat/components/audio-call-widget';
import api from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { playNotificationSound } from '@/lib/utils';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token: token,
      },
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
     
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
      <GlobalCallListener />
    </SocketContext.Provider>
  );
};

function GlobalCallListener() {
  const { socket } = useSocket();
  const queryClient = useQueryClient();
  const [incomingCall, setIncomingCall] = useState<{ roomId: string, caller: any } | null>(null);
  const [activeCallData, setActiveCallData] = useState<{ token: string, url: string, roomName: string } | null>(null);

  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data: { roomId: string, caller: any }) => {
      setIncomingCall(data);
    };

    const handleCallResponse = async (data: { responderId: string, accepted: boolean }) => {
      // This is mostly for the caller to know if the receiver rejected, but LiveKit handles the actual connection.
      if (!data.accepted) {
        // Maybe show a toast
        console.log('Call was rejected by', data.responderId);
      }
    };

    const handleDirectMessage = () => {
      // Refresh the conversations list so the new direct chat appears in the sidebar!
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      playNotificationSound();
    };

    const handleCallCancelled = (data: { roomId: string }) => {
      setIncomingCall((prev) => {
        if (prev?.roomId === data.roomId) return null;
        return prev;
      });
    };

    socket.on('incoming-call', handleIncomingCall);
    socket.on('call-response', handleCallResponse);
    socket.on('directMessage', handleDirectMessage);
    socket.on('call-cancelled', handleCallCancelled);

    return () => {
      socket.off('incoming-call', handleIncomingCall);
      socket.off('call-response', handleCallResponse);
      socket.off('directMessage', handleDirectMessage);
      socket.off('call-cancelled', handleCallCancelled);
    };
  }, [socket, queryClient]);

  const acceptCall = async () => {
    if (!incomingCall) return;
    try {
      const { data } = await api.get(`/chat/call/token?room=${incomingCall.roomId}`);
      setActiveCallData({ 
        token: data.token, 
        url: data.url, 
        roomName: incomingCall.caller.fullName 
      });
      socket?.emit('call-respond', { callerId: incomingCall.caller._id, accepted: true });
    } catch (e) {
      console.error('Failed to join call');
    } finally {
      setIncomingCall(null);
    }
  };

  const rejectCall = () => {
    if (!incomingCall) return;
    socket?.emit('call-respond', { callerId: incomingCall.caller._id, accepted: false });
    setIncomingCall(null);
  };

  return (
    <>
      <IncomingCallModal 
        caller={incomingCall?.caller || null} 
        onAccept={acceptCall} 
        onReject={rejectCall} 
      />
      {activeCallData && (
        <AudioCallWidget 
          token={activeCallData.token} 
          wsUrl={activeCallData.url} 
          roomName={activeCallData.roomName}
          onDisconnect={(wasAnswered) => {
            setActiveCallData(null);
            // Receiver disconnecting. We don't need to send call-cancel since the caller handles it if missed, 
            // and if answered, we're just leaving the room.
          }} 
        />
      )}
    </>
  );
}
