'use client';

import React from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useParticipants,
  useLocalParticipant,
  useRoomContext,
  useTracks,
  VideoConference,
  VideoTrack,
} from '@livekit/components-react';
import { Track, RoomEvent } from 'livekit-client';
import { PhoneOff, Mic, MicOff, MonitorUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AudioCallWidget({ 
  token, 
  wsUrl, 
  roomName, 
  callType = 'audio',
  onDisconnect 
}: { 
  token: string, 
  wsUrl: string, 
  roomName: string, 
  callType?: 'audio' | 'video',
  onDisconnect: (wasAnswered: boolean) => void 
}) {
  const maxParticipantsRef = React.useRef(0);
  if (!token || !wsUrl) return null;

  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={true}
      video={callType === 'video'}
      onDisconnected={() => onDisconnect(maxParticipantsRef.current > 1)}
      className={callType === 'video'
        ? 'fixed inset-3 sm:inset-6 bg-background border border-border/50 shadow-2xl rounded-[2rem] overflow-hidden z-[100] animate-in fade-in duration-300'
        : 'fixed bottom-6 right-6 w-80 bg-background/90 backdrop-blur-3xl border border-border/50 shadow-2xl rounded-[2.5rem] overflow-hidden z-[100] animate-in slide-in-from-bottom-10 fade-in duration-500'}
    >
      {/* Invisible component that plays all incoming audio tracks */}
      <RoomAudioRenderer />
      
      {/* Custom UI for the call */}
      {callType === 'video' ? (
        <VideoConference />
      ) : (
        <ActiveCallUI roomName={roomName} maxParticipantsRef={maxParticipantsRef} />
      )}
    </LiveKitRoom>
  );
}

function ActiveCallUI({ roomName, maxParticipantsRef }: { roomName: string, maxParticipantsRef: React.MutableRefObject<number> }) {
  const participants = useParticipants();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const room = useRoomContext();
  const screenShareTracks = useTracks([Track.Source.ScreenShare]);
  const [callDuration, setCallDuration] = React.useState(0);
  const hadRemoteRef = React.useRef(false);

  React.useEffect(() => {
    if (participants.length > maxParticipantsRef.current) {
      maxParticipantsRef.current = participants.length;
    }
  }, [participants.length, maxParticipantsRef]);

  // Track if remote participants ever joined, and auto-disconnect when they all leave
  React.useEffect(() => {
    if (participants.length > 1) {
      hadRemoteRef.current = true;
    }

    // If we previously had remote participants and now we're alone, end the call
    if (hadRemoteRef.current && participants.length <= 1) {
      const timeout = setTimeout(() => {
        room.disconnect();
      }, 1500); // Small delay to avoid race conditions during brief reconnects
      return () => clearTimeout(timeout);
    }
  }, [participants.length, room]);

  // Also listen for the ParticipantDisconnected event as a backup
  React.useEffect(() => {
    const handleParticipantDisconnected = () => {
      // Check if we're the only one left after the event
      const remoteCount = room.remoteParticipants.size;
      if (hadRemoteRef.current && remoteCount === 0) {
        setTimeout(() => {
          room.disconnect();
        }, 1500);
      }
    };

    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    return () => {
      room.off(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    };
  }, [room]);
  
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (participants.length > 1) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [participants.length]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Direct mic toggle — works reliably on all devices including mobile
  const toggleMic = async () => {
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch (err) {
      console.error('[Call] Failed to toggle microphone:', err);
    }
  };

  // Direct screen share toggle
  const toggleScreenShare = async () => {
    try {
      const isScreenSharing = localParticipant.isScreenShareEnabled;
      await localParticipant.setScreenShareEnabled(!isScreenSharing);
    } catch (err) {
      console.error('[Call] Failed to toggle screen share:', err);
    }
  };

  // Direct disconnect
  const handleDisconnect = () => {
    room.disconnect();
  };

  return (
    <div className="p-5 flex flex-col gap-4 relative">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] bg-brand-500 rounded-full blur-[50px]" />
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-brand-500">
           <div className="relative flex h-3 w-3">
             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
             <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.2em]">Quantum Link</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground bg-muted/40 border border-border/50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-inner">
           <Users className="h-3 w-3 text-brand-500/70" />
           <span>{participants.length}</span>
        </div>
      </div>

      <div className="relative z-10 text-center py-6">
        <h4 className="text-lg font-black uppercase italic tracking-tighter truncate max-w-[250px] mx-auto text-foreground drop-shadow-md">
          {roomName}
        </h4>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.25em] mt-2">
          {participants.length > 1 ? `Link Established - ${formatDuration(callDuration)}` : 'Awaiting Connection...'}
        </p>
      </div>

      {screenShareTracks.length > 0 && (
        <div className="relative z-10 overflow-hidden rounded-2xl border border-blue-400/30 bg-black shadow-xl">
          <VideoTrack
            trackRef={screenShareTracks[0]}
            className="block max-h-[52vh] w-full object-contain"
          />
          <div className="absolute left-3 top-3 rounded-full bg-blue-500 px-3 py-1 text-[8px] font-black uppercase tracking-widest text-white shadow-lg">
            Screen share live
          </div>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-center gap-5 pt-2 pb-1">
         <Button 
           onClick={toggleMic}
           variant={isMicrophoneEnabled ? "outline" : "destructive"} 
           size="icon" 
           className="rounded-2xl h-14 w-14 border border-border/50 shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group bg-background/50 backdrop-blur-sm"
         >
           {isMicrophoneEnabled ? (
              <Mic className="h-6 w-6 text-brand-500 group-hover:text-brand-400" />
           ) : (
              <MicOff className="h-6 w-6 text-foreground" />
           )}
         </Button>

         <Button 
           onClick={toggleScreenShare}
           variant="outline" 
           size="icon" 
           aria-label="Share screen" 
           className="rounded-2xl h-14 w-14 border border-border/50 shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 bg-background/50 backdrop-blur-sm"
         >
           <MonitorUp className="h-6 w-6 text-blue-400" />
         </Button>
         
         <Button 
           onClick={handleDisconnect}
           variant="destructive" 
           size="icon" 
           className="rounded-2xl h-14 w-14 shadow-[0_0_30px_rgba(239,68,68,0.2)] hover:shadow-[0_0_40px_rgba(239,68,68,0.4)] transition-all duration-300 hover:scale-110 active:scale-95"
         >
           <PhoneOff className="h-6 w-6" />
         </Button>
      </div>
    </div>
  );
}
